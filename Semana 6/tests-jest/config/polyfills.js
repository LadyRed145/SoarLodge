import { TextEncoder, TextDecoder } from "node:util";
globalThis.TextEncoder ??= TextEncoder;
globalThis.TextDecoder ??= TextDecoder;

// Valores de Vite para pruebas; cada entorno Jest tiene su propio objeto.
globalThis.__SOARLODGE_TEST_ENV__ = { BASE_URL: '/', MODE: 'test', DEV: false, PROD: false, VITE_API_ORIGIN: '' };
