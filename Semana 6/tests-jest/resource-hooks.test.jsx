import { ENDPOINTS, GQL } from "./mocks/endpoints.js";
import { renderHook, act, waitFor } from "@testing-library/react";
import { http, HttpResponse, delay } from "msw";
import { server } from "./mocks/server.js";
import fixtures from "./mocks/fixtures.json";
import { useApiResource } from "../src/hooks/useApiResource.js";
import { useTravelOptions } from "../src/hooks/useTravelOptions.js";

const URL = ENDPOINTS.destinations;

describe("Hook REST: estados reactivos", () => {
  test("pasa de loading a success", async () => {
    const { result } = renderHook(() =>
      useApiResource("/api/destinations")
    );

    expect(result.current.status).toBe("loading");

    await waitFor(() =>
      expect(result.current.status).toBe("success")
    );

    expect(result.current.data.total).toBe(9);
    expect(result.current.error).toBeNull();
  });

  test("expone errores y permite reintentar", async () => {
    server.use(http.get(URL, () =>
      HttpResponse.json({}, { status: 500 })
    ));

    const { result } = renderHook(() =>
      useApiResource("/api/destinations")
    );

    await waitFor(() =>
      expect(result.current.status).toBe("error")
    );

    expect(result.current.error.code).toBe("SERVER_ERROR");

    server.resetHandlers();
    act(() => result.current.retry());

    expect(result.current.status).toBe("loading");

    await waitFor(() =>
      expect(result.current.status).toBe("success")
    );
  });

  test("no muestra datos antiguos al cambiar de destino", async () => {
    const { result, rerender } = renderHook(
      ({ path }) => useApiResource(path),
      { initialProps: { path: "/api/destinations/kioto" } }
    );

    await waitFor(() =>
      expect(result.current.data?.destination.id).toBe("kioto")
    );

    rerender({ path: "/api/destinations/lisboa" });
    expect(result.current.status).toBe("loading");
    expect(result.current.data).toBeNull();

    await waitFor(() =>
      expect(result.current.data?.destination.id).toBe("lisboa")
    );
  });

  test("ignora una respuesta antigua tras cambiar de ruta", async () => {
    server.use(http.get(URL + "/kioto", async () => {
      await delay(120);
      return HttpResponse.json({
        destination: fixtures.destinations.find(d => d.id === "kioto")
      });
    }));

    const { result, rerender } = renderHook(
      ({ path }) => useApiResource(path),
      { initialProps: { path: "/api/destinations/kioto" } }
    );

    rerender({ path: "/api/destinations/lisboa" });

    await waitFor(() =>
      expect(result.current.data?.destination.id).toBe("lisboa")
    );

    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 150));
    });

    expect(result.current.data.destination.id).toBe("lisboa");
  });
});

describe("Hooks GraphQL y disponibilidad", () => {
  test("permanece idle sin destino", () => {
    const { result } = renderHook(() => useTravelOptions(null));

    expect(result.current.status).toBe("idle");
    expect(result.current.data).toBeNull();
  });

  test("carga vuelos y hoteles reales del contrato", async () => {
    const { result } = renderHook(() => useTravelOptions("kioto"));

    expect(result.current.status).toBe("loading");

    await waitFor(() =>
      expect(result.current.status).toBe("success")
    );

    expect(result.current.data.flights).toHaveLength(6);
    expect(result.current.data.hotels).toHaveLength(6);
  });

  test("rechaza ofertas incompletas", async () => {
    server.use(GQL.query("TravelOptions", () =>
      HttpResponse.json({
        data: { flights: [{}], hotels: [] }
      })
    ));

    const { result } = renderHook(() => useTravelOptions("kioto"));

    await waitFor(() =>
      expect(result.current.status).toBe("error")
    );

    expect(result.current.error.code).toBe("INVALID_RESPONSE");
  });

  test("se recupera de errores mediante retry", async () => {
    server.use(GQL.query("TravelOptions", () =>
      HttpResponse.json({
        errors: [{ message: "Error temporal" }]
      })
    ));

    const { result } = renderHook(() => useTravelOptions("kioto"));

    await waitFor(() =>
      expect(result.current.status).toBe("error")
    );

    expect(result.current.error.code).toBe("GRAPHQL_ERROR");

    server.resetHandlers();
    act(() => result.current.retry());

    await waitFor(() =>
      expect(result.current.status).toBe("success")
    );
  });

  test("actualiza disponibilidad al cambiar destino", async () => {
    const { result, rerender } = renderHook(
      ({ id }) => useTravelOptions(id),
      { initialProps: { id: "kioto" } }
    );

    await waitFor(() =>
      expect(result.current.status).toBe("success")
    );

    rerender({ id: "lisboa" });
    expect(result.current.status).toBe("loading");

    await waitFor(() =>
      expect(result.current.status).toBe("success")
    );

    expect(result.current.data.flights.every(
      f => f.destinationId === "lisboa"
    )).toBe(true);
  });
});
