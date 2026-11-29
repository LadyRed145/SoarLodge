import { render } from "@testing-library/react";
import App from "../../src/App.jsx";

/** Simula capacidades del navegador sin ejecutar animaciones gráficas en jsdom. */
export function prepareBrowser({ mobile = false } = {}) {

  // jsdom no dispone de un contexto grafico Canvas.
  // Se conserva el fallback original del componente.
  jest.spyOn(HTMLCanvasElement.prototype, "getContext")
    .mockReturnValue(null);

  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: jest.fn(query => ({
      matches: query.includes("prefers-reduced-motion") ||
        (mobile && query.includes("max-width: 760px")),
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn()
    }))
  });

  Object.defineProperty(window, "scrollTo", {
    configurable: true,
    writable: true,
    value: jest.fn()
  });

  Object.defineProperty(Element.prototype, "scrollIntoView", {
    configurable: true,
    writable: true,
    value: jest.fn()
  });
}

/** Monta la aplicación completa con su router real en la ruta indicada. */
export function renderApp(path = "/", options = {}) {
  prepareBrowser(options);
  window.history.replaceState({}, "", path);
  return render(<App />);
}
