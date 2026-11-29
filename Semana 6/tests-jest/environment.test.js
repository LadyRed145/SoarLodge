import { apiUrl } from "../src/lib/api-origin.js";
import { assetPath } from "../src/lib/asset-path.js";

describe("Compatibilidad de Jest con Soarlodge", () => {
  test("resuelve el endpoint REST local", () => {
    expect(apiUrl("/api/destinations")).toBe("/api/destinations");
  });

  test("resuelve el endpoint GraphQL local", () => {
    expect(apiUrl("/graphql")).toBe("/graphql");
  });

  test("resuelve recursos publicos de Vite", () => {
    expect(assetPath("/images/test.svg")).toBe("/images/test.svg");
  });

  test("dispone de un entorno DOM", () => {
    const button = document.createElement("button");
    button.textContent = "Soarlodge";
    expect(button.textContent).toBe("Soarlodge");
  });
});
