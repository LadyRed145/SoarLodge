import { act, render } from '@testing-library/react';
import HeroFlightTrail from '../src/components/HeroFlightTrail.jsx';
import TripSkyScene from '../src/components/TripSkyScene.jsx';

// Reloj de fotogramas manual: cada avance ejecuta únicamente los callbacks pendientes.
function browser({ observers = true, reduced = false, width = 1000, dpr = 2 } = {}) {
  const originals = new Map();
  const set = (obj, key, value) => { originals.set(key, [obj, Object.getOwnPropertyDescriptor(obj, key)]); Object.defineProperty(obj, key, { configurable: true, writable: true, value }); };
  const pending = new Map(); let id = 0;
  set(window, 'requestAnimationFrame', jest.fn(fn => { pending.set(++id, fn); return id; }));
  set(window, 'cancelAnimationFrame', jest.fn(n => pending.delete(n)));
  const motion = { matches: reduced, addEventListener: jest.fn(), removeEventListener: jest.fn() };
  set(window, 'matchMedia', jest.fn(() => motion));
  set(window, 'devicePixelRatio', dpr);
  set(document, 'hidden', false);
  jest.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ width, height: 500 });
  const ctx = Object.fromEntries(['setTransform','clearRect','beginPath','arc','fill'].map(k => [k, jest.fn()]));
  jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx);
  const resize = { observe: jest.fn(), disconnect: jest.fn() }, intersection = { observe: jest.fn(), disconnect: jest.fn() };
  let resizeCallback, intersectionCallback;
  set(globalThis, 'ResizeObserver', observers ? class { constructor(fn) { resizeCallback = fn; return resize; } } : undefined);
  set(globalThis, 'IntersectionObserver', observers ? class { constructor(fn) { intersectionCallback = fn; return intersection; } } : undefined);
  return { pending, ctx, motion, resize, intersection,
    frame(time) { act(() => { const callbacks = [...pending.values()]; pending.clear(); callbacks.forEach(fn => fn(time)); }); },
    visible(value) { act(() => intersectionCallback(value === undefined ? [] : [{ isIntersecting: value }])); },
    resizeNow() { act(() => resizeCallback()); },
    reduce(value) { motion.matches = value; act(() => motion.addEventListener.mock.calls[0][1]()); },
    hidden(value) { document.hidden = value; act(() => document.dispatchEvent(new Event('visibilitychange'))); },
    restore() { for (const [key,[obj,desc]] of originals) { if (desc) Object.defineProperty(obj,key,desc); else delete obj[key]; } }
  };
}
let env;
afterEach(() => env?.restore());

test('Inicio dibuja partículas, alterna profundidad y se oculta en escala', () => {
  env = browser(); const {container,unmount} = render(<HeroFlightTrail/>);
  const plane = container.querySelector('.hero-plane'), wrapper = container.firstChild;
  expect(env.ctx.setTransform).toHaveBeenCalledWith(1.75,0,0,1.75,0,0);
  env.frame(0);
  for(let t=50;t<=7400;t+=50) env.frame(t);
  expect(env.ctx.arc).toHaveBeenCalled(); expect(env.ctx.fill).toHaveBeenCalled();
  expect(plane.style.visibility).toBe('hidden');
  env.frame(8700); env.frame(9100);
  expect(wrapper.dataset.depth).toBe('front'); expect(plane.style.visibility).toBe('visible');
  env.visible(false); expect(env.pending.size).toBe(0);
  env.visible(false); env.visible(); expect(env.pending.size).toBe(1);
  env.hidden(true); expect(env.pending.size).toBe(0); env.hidden(false);
  env.reduce(true); expect(env.pending.size).toBe(0); expect(wrapper.dataset.depth).toBe('behind');
  env.resizeNow(); expect(plane.style.transform).toContain('rotate(-9deg)');
  env.reduce(false); expect(env.pending.size).toBe(1); unmount();
  expect(env.pending.size).toBe(0); expect(env.resize.disconnect).toHaveBeenCalled(); expect(env.intersection.disconnect).toHaveBeenCalled();
  expect(env.motion.removeEventListener).toHaveBeenCalledWith('change',expect.any(Function));
});
test('Inicio sin observadores usa resize y respeta movimiento reducido desde el montaje', () => {
  env = browser({observers:false,reduced:true,width:390,dpr:0});
  const {container,unmount}=render(<HeroFlightTrail/>);
  expect(env.pending.size).toBe(0); expect(env.ctx.setTransform).toHaveBeenCalledWith(1,0,0,1,0,0);
  act(()=>window.dispatchEvent(new Event('resize')));
  expect(container.querySelector('.hero-plane').style.visibility).toBe('visible');
  env.reduce(false); env.frame(0); unmount(); expect(env.pending.size).toBe(0);
});
test('Mi viaje alterna escondite, pausa, vuelo y desaparición; libera observadores', () => {
  env=browser(); const {container,unmount}=render(<TripSkyScene/>); const plane=container.querySelector('.trip-sky__plane');
  env.frame(0); expect(plane.dataset.mode).toBe('peek'); expect(plane.style.opacity).toBe('0');
  env.frame(4000); expect(plane.style.opacity).toBe('1');
  env.frame(8100); expect(plane.dataset.mode).toBe('pause'); expect(plane.style.visibility).toBe('hidden');
  // El primer vuelo comienza tras 19.800 ms de juegos y pausas.
  env.frame(19900); expect(plane.dataset.mode).toBe('flight'); expect(Number(plane.style.opacity)).toBeLessThan(1);
  env.frame(23000); expect(plane.style.opacity).toBe('1');
  env.frame(26700); expect(Number(plane.style.opacity)).toBeLessThan(1);
  env.resizeNow(); env.visible(false); expect(env.pending.size).toBe(0); env.visible(false); env.visible();
  env.hidden(true); expect(env.pending.size).toBe(0); env.hidden(false);
  env.reduce(true); expect(plane.style.visibility).toBe('hidden'); env.reduce(false);
  unmount(); expect(env.pending.size).toBe(0); expect(env.resize.disconnect).toHaveBeenCalled(); expect(env.intersection.disconnect).toHaveBeenCalled();
});
test('Mi viaje sin observadores respeta movimiento reducido y elimina el listener resize', () => {
  env=browser({observers:false,reduced:true,width:390}); const remove=jest.spyOn(window,'removeEventListener');
  const {unmount}=render(<TripSkyScene/>); expect(env.pending.size).toBe(0);
  act(()=>window.dispatchEvent(new Event('resize'))); env.reduce(false); env.frame(0); unmount();
  expect(remove).toHaveBeenCalledWith('resize',expect.any(Function)); expect(env.pending.size).toBe(0);
});
