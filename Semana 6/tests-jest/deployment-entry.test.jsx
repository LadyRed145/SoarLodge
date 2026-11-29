import { act, screen } from '@testing-library/react';
import { assetPath } from '../src/lib/asset-path.js';
import { apiUrl } from '../src/lib/api-origin.js';

test('Entrada de producción monta la aplicación y resuelve una ruta hash de Pages', async () => {
  const env = globalThis.__SOARLODGE_TEST_ENV__;
  const rootElement = document.createElement('div'); rootElement.id='root'; document.body.append(rootElement);
  const realCreateRoot = require("react-dom/client").createRoot;
  let root;
  const spy = jest.spyOn(require("react-dom/client"), "createRoot").mockImplementation(element => { root = realCreateRoot(element); return root; });
  const previous = window.location.href;
  try {
    env.BASE_URL='/soarlodge/'; env.VITE_API_ORIGIN='https://example.test/';
    window.history.replaceState({},'', '/#/nosotros');
    window.scrollTo=jest.fn();
    await act(async()=> { require('../src/main.jsx'); });
    expect(spy).toHaveBeenCalledWith(rootElement);
    expect(screen.getByRole('heading',{level:1})).toHaveTextContent('Viajemos con más alegría.');
    expect(window.location.hash).toBe('#/nosotros');
    expect(assetPath('/logo.svg')).toBe('/soarlodge/logo.svg');
    expect(apiUrl('/api/health')).toBe('https://example.test/api/health');
    env.BASE_URL=''; expect(assetPath('logo.svg')).toBe('/logo.svg');
  } finally {
    act(()=>root?.unmount()); rootElement.remove(); window.history.replaceState({},'',previous);
    env.BASE_URL='/'; env.VITE_API_ORIGIN='';
  }
});
