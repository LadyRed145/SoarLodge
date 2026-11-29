import { renderHook, act } from "@testing-library/react";
import fixtures from "./mocks/fixtures.json";
import { useDestinationFilters } from "../src/hooks/useDestinationFilters.js";
import { useTripSelection } from "../src/hooks/useTripSelection.js";
import { TripPlannerProvider } from "../src/context/TripPlannerContext.jsx";
import { STORAGE_KEY } from "../src/lib/planner.js";

const destinations = fixtures.destinations;
const id = "kioto";
const flights = fixtures.flights.filter(f => f.destinationId === id);
const hotels = fixtures.hotels.filter(h => h.destinationId === id);

const wrapper = ({ children }) =>
  <TripPlannerProvider>{children}</TripPlannerProvider>;

const renderPlanner = () =>
  renderHook(() => useTripSelection(id, flights, hotels), { wrapper });

describe("Hook de filtros", () => {
  test("inicia con todos los destinos", () => {
    const { result } = renderHook(() =>
      useDestinationFilters(destinations)
    );

    expect(result.current.filtered).toHaveLength(9);
  });

  test("actualiza la busqueda sin distinguir acentos", () => {
    const { result } = renderHook(() =>
      useDestinationFilters(destinations)
    );

    act(() => result.current.setSearch("Japon"));

    expect(result.current.filtered.map(d => d.id)).toEqual(["kioto"]);
  });

  test("combina filtros y permite reiniciarlos", () => {
    const { result } = renderHook(() =>
      useDestinationFilters(destinations)
    );

    act(() => result.current.setRegion("europa"));
    expect(result.current.filtered).toHaveLength(2);

    act(() => result.current.setSearch("Lisboa"));
    expect(result.current.filtered).toHaveLength(1);

    act(() => result.current.reset());
    expect(result.current.filtered).toHaveLength(9);
    expect(result.current.region).toBe("all");
    expect(result.current.order).toBe("name");
  });

  test("ordena por pais", () => {
    const { result } = renderHook(() =>
      useDestinationFilters(destinations)
    );

    act(() => result.current.setOrder("country"));

    const countries = result.current.filtered.map(d => d.country);
    expect(countries).toEqual(
      [...countries].sort((a, b) => a.localeCompare(b, "es"))
    );
  });

  test("sincroniza nuevos parametros iniciales", () => {
    const { result, rerender } = renderHook(
      ({ search, region }) =>
        useDestinationFilters(destinations, search, region),
      { initialProps: { search: "", region: "all" } }
    );

    rerender({ search: "Lisboa", region: "europa" });
    expect(result.current.filtered.map(d => d.id)).toEqual(["lisboa"]);
  });
});

describe("Hook del planificador", () => {
  test("inicia con tres periodos y ofertas filtradas", () => {
    const { result } = renderPlanner();

    expect(result.current.periods).toHaveLength(3);
    expect(result.current.flights).toHaveLength(2);
    expect(result.current.hotels).toHaveLength(2);
    expect(result.current.selection.flightId).toBeNull();
  });

  test("permite elegir y retirar un vuelo", () => {
    const { result } = renderPlanner();
    const flight = result.current.flights.find(f =>
      f.available && f.seatsLeft >= 1
    );

    expect(flight).toBeDefined();

    act(() => result.current.select("flight", flight.id));
    expect(result.current.selection.flightId).toBe(flight.id);

    act(() => result.current.select("flight", flight.id));
    expect(result.current.selection.flightId).toBeNull();
  });

  test("permite elegir alojamiento independientemente", () => {
    const { result } = renderPlanner();
    const hotel = result.current.hotels.find(h =>
      h.available && h.roomsLeft >= 1
    );

    expect(hotel).toBeDefined();

    act(() => result.current.select("hotel", hotel.id));

    expect(result.current.selection.hotelId).toBe(hotel.id);
    expect(result.current.selection.flightId).toBeNull();
  });

  test("actualiza viajeros y habitaciones", () => {
    const { result } = renderPlanner();

    act(() => result.current.change("travelers", 2));
    act(() => result.current.change("rooms", 2));

    expect(result.current.settings.travelers).toBe(2);
    expect(result.current.settings.rooms).toBe(2);
  });

  test("rechaza ofertas inexistentes", () => {
    const { result } = renderPlanner();

    act(() => result.current.select("flight", "inexistente"));

    expect(result.current.selection.flightId).toBeNull();
  });

  test("cambia periodo y elimina selecciones anteriores", () => {
    const { result } = renderPlanner();
    const flight = result.current.flights.find(f =>
      f.available && f.seatsLeft >= 1
    );

    act(() => result.current.select("flight", flight.id));

    const period = result.current.periods[1].value;
    act(() => result.current.change("period", period));

    expect(result.current.settings.period).toBe(period);
    expect(result.current.selection.flightId).toBeNull();
    expect(result.current.selection.hotelId).toBeNull();
  });

  test("limpia selecciones sin borrar configuracion", () => {
    const { result } = renderPlanner();
    const hotel = result.current.hotels.find(h =>
      h.available && h.roomsLeft >= 1
    );

    act(() => result.current.select("hotel", hotel.id));
    act(() => result.current.clear());

    expect(result.current.selection.flightId).toBeNull();
    expect(result.current.selection.hotelId).toBeNull();
    expect(result.current.settings.travelers).toBe(1);
  });

  test("persiste y recupera el plan al volver a montar", () => {
    const first = renderPlanner();
    const flight = first.result.current.flights.find(f =>
      f.available && f.seatsLeft >= 1
    );

    act(() => first.result.current.select("flight", flight.id));

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    expect(stored.flightId).toBe(flight.id);

    first.unmount();

    const second = renderPlanner();
    expect(second.result.current.selection.flightId).toBe(flight.id);
  });
});
