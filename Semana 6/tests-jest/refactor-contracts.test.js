import { readLocal, writeLocal } from "../src/lib/storage.js";
import { hasJSONContent, withRequestTimeout } from "../src/lib/http.js";

describe("Contratos de los helpers compartidos", () => {
  test("el almacenamiento bloqueado no impide continuar la sesion", () => {
    jest.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    expect(readLocal("demo", JSON.parse, () => [])).toEqual([]);
    expect(() => writeLocal("demo", { id: "kioto" })).not.toThrow();
  });

  test("conserva el contrato de contenido JSON de cada servicio", () => {
    const response = { headers: { get: () => "APPLICATION/JSON" } };
    expect(hasJSONContent(response)).toBe(true);
    expect(hasJSONContent(response, true)).toBe(false);
    expect(hasJSONContent({})).toBe(false);
  });

  test("libera el temporizador incluso si la operacion falla", async () => {
    const clear = jest.spyOn(globalThis, "clearTimeout");
    const failure = new Error("fallo controlado");
    await expect(withRequestTimeout(1000, async () => { throw failure; })).rejects.toBe(failure);
    expect(clear).toHaveBeenCalled();
  });
});
