import "@testing-library/jest-dom";

import { server } from "../mocks/server.js";
import { clearApiCache, clearGraphQLCache } from "../../src/lib/api.js";

// MSW intercepta fetch; jsdom necesita resolver las rutas relativas explícitamente.
let interceptedFetch;

beforeAll(() => {
  server.listen({ onUnhandledRequest: "error" });
  interceptedFetch = globalThis.fetch;

  globalThis.fetch = (input, options) => {
    const target = typeof input === "string"
      ? new URL(input, window.location.href).href
      : input;

    return interceptedFetch(target, options);
  };
});

// Cada caso comienza sin overrides, cachés ni persistencia de otros casos.
afterEach(() => {
  server.resetHandlers();
  clearApiCache();
  clearGraphQLCache();
  localStorage.clear();
  sessionStorage.clear();
});

afterAll(() => {
  globalThis.fetch = interceptedFetch;
  server.close();
});
