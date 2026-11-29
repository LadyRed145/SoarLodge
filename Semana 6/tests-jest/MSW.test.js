import { ENDPOINTS } from "./mocks/endpoints.js";
import { http, HttpResponse } from "msw";
import { server } from "./mocks/server.js";
import fixtures from "./mocks/fixtures.json";
import { requestJSON, requestGraphQL } from "../src/lib/api.js";
import { submitDemoBooking } from "../src/lib/booking.js";
import { TRAVEL_OPTIONS_QUERY } from "../src/hooks/useTravelOptions.js";

describe("MSW: integraciones de Soarlodge", () => {
  test("intercepta el endpoint de salud", async () => {
    const result = await requestJSON("/api/health");
    expect(result.status).toBe("ok");
  });

  test("devuelve las cinco regiones", async () => {
    const result = await requestJSON("/api/regions");
    expect(result.regions).toHaveLength(5);
    expect(result.total).toBe(5);
  });

  test("devuelve los nueve destinos", async () => {
    const result = await requestJSON("/api/destinations");
    expect(result.destinations).toHaveLength(9);
    expect(result.total).toBe(9);
  });

  test("filtra destinos por región", async () => {
    const result = await requestJSON("/api/destinations?region=europa");
    expect(result.destinations).toHaveLength(2);
    expect(result.destinations.every(d => d.region === "europa")).toBe(true);
  });

  test("busca destinos sin distinguir acentos", async () => {
    const result = await requestJSON("/api/destinations?q=Japon");
    expect(result.destinations.map(d => d.id)).toEqual(["kioto"]);
  });

  test("obtiene el detalle de un destino", async () => {
    const result = await requestJSON("/api/destinations/kioto");
    expect(result.destination.id).toBe("kioto");
  });

  test("procesa un destino inexistente", async () => {
    await expect(
      requestJSON("/api/destinations/inexistente")
    ).rejects.toMatchObject({ status: 404, code: "NOT_FOUND" });
  });

  test("GraphQL devuelve vuelos y hoteles del destino", async () => {
    const result = await requestGraphQL(
      TRAVEL_OPTIONS_QUERY, { destinationId: "kioto" }
    );

    expect(result.flights).toHaveLength(6);
    expect(result.hotels).toHaveLength(6);
    expect(result.flights.every(f => f.destinationId === "kioto")).toBe(true);
    expect(result.hotels.every(h => h.destinationId === "kioto")).toBe(true);
  });

  test("GraphQL no mezcla ofertas de destinos diferentes", async () => {
    const [a, b] = await Promise.all([
      requestGraphQL(TRAVEL_OPTIONS_QUERY, { destinationId: "kioto" }),
      requestGraphQL(TRAVEL_OPTIONS_QUERY, { destinationId: "lisboa" })
    ]);

    expect(a.flights[0].destinationId).toBe("kioto");
    expect(b.flights[0].destinationId).toBe("lisboa");
  });

  test("intercepta el POST de reserva y devuelve un voucher válido", async () => {
    const result = await submitDemoBooking(fixtures.bookingPayload);
    expect(result.mode).toBe("DEMO");
    expect(result.bookingId).toBe("SOAR-ABC12345");
    expect(result.total).toBe(fixtures.voucher.total);
    expect(result).not.toHaveProperty("customer");
  });

  test("permite simular una caída del servicio", async () => {
    server.use(
      http.get(ENDPOINTS.destinations, () =>
        HttpResponse.json({ error: "Servicio caído" }, { status: 500 })
      )
    );

    await expect(
      requestJSON("/api/destinations")
    ).rejects.toMatchObject({ status: 500, code: "SERVER_ERROR" });
  });

  test("restablece los handlers después de un error", async () => {
    const result = await requestJSON("/api/destinations");
    expect(result.destinations).toHaveLength(9);
  });
});
