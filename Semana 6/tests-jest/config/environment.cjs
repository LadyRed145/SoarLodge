const { TestEnvironment } = require("jest-environment-jsdom");

class SoarlodgeEnvironment extends TestEnvironment {
  async setup() {
    await super.setup();

    // Mantiene la identidad del error JSON entre Node.js y jsdom.
    this.global.SyntaxError = globalThis.SyntaxError;

    // FormData permanece en jsdom para admitir elementos HTML; MessageChannel
    // no se copia porque el scheduler de React mantendría recursos abiertos.
    const globals = [
      "fetch", "Request", "Response", "Headers",
      "TextEncoder", "TextDecoder",
      "ReadableStream", "WritableStream", "TransformStream",
      "BroadcastChannel",
      "AbortController", "AbortSignal",
      "Blob", "File", "structuredClone"
    ];

    for (const key of globals) {
      if (globalThis[key] !== undefined) {
        this.global[key] = globalThis[key];
      }
    }
  }
}

module.exports = SoarlodgeEnvironment;
