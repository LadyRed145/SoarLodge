import { ENDPOINTS, GQL } from "./mocks/endpoints.js";
import { http, HttpResponse, delay } from "msw";
import { server } from "./mocks/server.js";
import fixtures from "./mocks/fixtures.json";
import {
  requestJSON, getResource, clearApiCache,
  requestGraphQL, getGraphQLResource, clearGraphQLCache
} from "../src/lib/api.js";
import { TRAVEL_OPTIONS_QUERY as QUERY } from "../src/hooks/useTravelOptions.js";

const REST = ENDPOINTS.destinations;
const vars = { destinationId: "kioto" };

describe("Servicio REST", () => {
  test("rechaza un error HTTP 400", async () => {
    server.use(http.get(REST, () =>
      HttpResponse.json({}, { status: 400 })
    ));
    await expect(requestJSON("/api/destinations"))
      .rejects.toMatchObject({ code: "HTTP_ERROR", status: 400 });
  });

  test("rechaza contenido no JSON", async () => {
    server.use(http.get(REST, () => HttpResponse.text("HTML")));
    await expect(requestJSON("/api/destinations"))
      .rejects.toMatchObject({ code: "INVALID_RESPONSE" });
  });

  test("rechaza JSON malformado", async () => {
    server.use(http.get(REST, () => new HttpResponse("{", {
      headers: { "Content-Type": "application/json" }
    })));
    await expect(requestJSON("/api/destinations"))
      .rejects.toMatchObject({ code: "INVALID_JSON" });
  });

  test("rechaza totales inconsistentes", async () => {
    server.use(http.get(REST, () =>
      HttpResponse.json({ destinations: [], total: 9 })
    ));
    await expect(requestJSON("/api/destinations"))
      .rejects.toMatchObject({ code: "INVALID_RESPONSE" });
  });

  test("detecta desconexion", async () => {
    server.use(http.get(REST, () => HttpResponse.error()));
    await expect(requestJSON("/api/destinations"))
      .rejects.toMatchObject({ code: "NETWORK_ERROR" });
  });

  test("detecta timeout", async () => {
    server.use(http.get(REST, async () => {
      await delay(100);
      return HttpResponse.json({
        destinations: fixtures.destinations, total: 9
      });
    }));
    await expect(requestJSON("/api/destinations", { timeoutMs: 20 }))
      .rejects.toMatchObject({ code: "TIMEOUT" });
  });

  test("deduplica solicitudes concurrentes y reutiliza cache", async () => {
    let calls = 0;
    server.use(http.get(REST, () => {
      calls++;
      return HttpResponse.json({
        destinations: fixtures.destinations, total: 9
      });
    }));

    const a = getResource("/api/destinations");
    const b = getResource("/api/destinations");

    expect(a).toBe(b);
    await Promise.all([a, b]);
    await getResource("/api/destinations");
    expect(calls).toBe(1);
  });

  test("permite forzar una nueva consulta", async () => {
    let calls = 0;
    server.use(http.get(REST, () => {
      calls++;
      return HttpResponse.json({
        destinations: fixtures.destinations, total: 9
      });
    }));

    await getResource("/api/destinations");
    await getResource("/api/destinations", { force: true });
    expect(calls).toBe(2);
  });

  test("consulta nuevamente tras expirar el TTL", async () => {
    let calls = 0;
    server.use(http.get(REST, () => {
      calls++;
      return HttpResponse.json({
        destinations: fixtures.destinations, total: 9
      });
    }));

    await getResource("/api/destinations", { ttlMs: 0 });
    await getResource("/api/destinations");
    expect(calls).toBe(2);
  });

  test("no conserva respuestas fallidas en cache", async () => {
    server.use(http.get(REST, () =>
      HttpResponse.json({}, { status: 500 })
    ));

    await expect(getResource("/api/destinations")).rejects.toThrow();
    server.resetHandlers();

    const result = await getResource("/api/destinations");
    expect(result.total).toBe(9);
  });

  test("limpia cache por ruta sin eliminar otras entradas", async () => {
    const regions = await getResource("/api/regions");
    const destinations = await getResource("/api/destinations");

    clearApiCache("/api/destinations");

    expect(await getResource("/api/regions")).toBe(regions);
    expect(await getResource("/api/destinations")).not.toBe(destinations);
  });
});

describe("Servicio GraphQL", () => {
  test("procesa errores GraphQL", async () => {
    server.use(GQL.query("TravelOptions", () =>
      HttpResponse.json({ errors: [{ message: "Consulta invalida" }] })
    ));

    await expect(requestGraphQL(QUERY, vars))
      .rejects.toMatchObject({ code: "GRAPHQL_ERROR" });
  });

  test("rechaza respuestas sin data", async () => {
    server.use(GQL.query("TravelOptions", () =>
      HttpResponse.json({ data: null })
    ));

    await expect(requestGraphQL(QUERY, vars))
      .rejects.toMatchObject({ code: "INVALID_RESPONSE" });
  });

  test("rechaza contenido no JSON", async () => {
    server.use(GQL.query("TravelOptions", () =>
      HttpResponse.text("Respuesta incorrecta")
    ));

    await expect(requestGraphQL(QUERY, vars))
      .rejects.toMatchObject({ code: "INVALID_RESPONSE" });
  });

  test("rechaza JSON malformado", async () => {
    server.use(GQL.query("TravelOptions", () =>
      new HttpResponse("{", {
        headers: { "Content-Type": "application/json" }
      })
    ));

    await expect(requestGraphQL(QUERY, vars))
      .rejects.toMatchObject({ code: "INVALID_JSON" });
  });

  test("procesa HTTP 500 sin errores GraphQL", async () => {
    server.use(GQL.query("TravelOptions", () =>
      HttpResponse.json({}, { status: 500 })
    ));

    await expect(requestGraphQL(QUERY, vars))
      .rejects.toMatchObject({ code: "HTTP_ERROR", status: 500 });
  });

  test("detecta desconexion GraphQL", async () => {
    server.use(GQL.query("TravelOptions", () =>
      HttpResponse.error()
    ));

    await expect(requestGraphQL(QUERY, vars))
      .rejects.toMatchObject({ code: "NETWORK_ERROR" });
  });

  test("detecta timeout GraphQL", async () => {
    server.use(GQL.query("TravelOptions", async () => {
      await delay(100);
      return HttpResponse.json({ data: {} });
    }));

    await expect(requestGraphQL(QUERY, vars, { timeoutMs: 20 }))
      .rejects.toMatchObject({ code: "TIMEOUT" });
  });

  test("comparte peticiones concurrentes", async () => {
    const a = getGraphQLResource(QUERY, vars);
    const b = getGraphQLResource(QUERY, vars);

    expect(a).toBe(b);

    const result = await a;
    expect(await getGraphQLResource(QUERY, vars)).toBe(result);
  });

  test("aisla cache por variables", async () => {
    const a = await getGraphQLResource(QUERY, vars);
    const b = await getGraphQLResource(QUERY, {
      destinationId: "lisboa"
    });

    expect(a.flights[0].destinationId).toBe("kioto");
    expect(b.flights[0].destinationId).toBe("lisboa");
  });

  test("fuerza una nueva consulta y permite limpiar cache", async () => {
    const a = await getGraphQLResource(QUERY, vars);
    const b = await getGraphQLResource(QUERY, vars, { force: true });

    expect(b).not.toBe(a);
    clearGraphQLCache();
    expect(await getGraphQLResource(QUERY, vars)).not.toBe(b);
  });

  test("respeta expiracion de cache GraphQL", async () => {
    const a = await getGraphQLResource(QUERY, vars, { ttlMs: 0 });
    const b = await getGraphQLResource(QUERY, vars);
    expect(b).not.toBe(a);
  });

  test("no conserva errores GraphQL en cache", async () => {
    server.use(GQL.query("TravelOptions", () =>
      HttpResponse.json({ errors: [{ message: "Error temporal" }] })
    ));

    await expect(getGraphQLResource(QUERY, vars)).rejects.toThrow();
    server.resetHandlers();

    const data = await getGraphQLResource(QUERY, vars);
    expect(data.flights).toHaveLength(6);
  });
});
