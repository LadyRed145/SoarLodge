const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');

// Invalida transformaciones antiguas cuando cambia el adaptador de Vite.
const babelHash = createHash('sha256')
  .update(readFileSync(join(__dirname, 'babel-jest.config.cjs')))
  .digest('hex').slice(0, 16);

module.exports = {
  cacheDirectory: join(tmpdir(), `soarlodge-jest-${babelHash}`),
  testEnvironment: "<rootDir>/tests-jest/config/environment.cjs",
  testEnvironmentOptions: {
    url: "http://localhost/",
    customExportConditions: ["node", "node-addons"]
  },
  transformIgnorePatterns: [
    "/node_modules/(?!msw/|@mswjs/|@bundled-es-modules/|@open-draft/|until-async/|rettime/|is-node-process/|strict-event-emitter/|outvariant/)"
  ],
  setupFiles: ["<rootDir>/tests-jest/config/polyfills.js"],
  setupFilesAfterEnv: ["<rootDir>/tests-jest/config/setup.js"],
  testMatch: ["<rootDir>/tests-jest/**/*.test.[jt]s?(x)"],
  transform: {
    "^.+\\.[cm]?[jt]sx?$": ["babel-jest", {
      configFile: require("path").resolve(__dirname, "babel-jest.config.cjs")
    }]
  },
  moduleNameMapper: {
    "\\.css$": "<rootDir>/tests-jest/config/styleMock.cjs"
  },
  clearMocks: true,
  restoreMocks: true,
  collectCoverageFrom: ["src/**/*.{js,jsx}"],
  coverageThreshold: {
    global: {
      statements: 80,
      branches: 70,
      functions: 80,
      lines: 80
    }
  },
  coverageDirectory: "coverage",
  coverageReporters: ["text", "html", "lcov", "json-summary"]
};
