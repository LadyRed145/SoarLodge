import { GQL } from "./mocks/endpoints.js";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HttpResponse } from "msw";
import { server } from "./mocks/server.js";
import { renderApp } from "./config/render-app.jsx";
import fixtures from "./mocks/fixtures.json";
import { STORAGE_KEY } from "../src/lib/planner.js";


async function loadTrip(id = "kioto") {
  renderApp("/destinos/" + id);
  await screen.findByLabelText("Fechas de viaje");
}

async function choosePack(user) {
  const flights = await screen.findAllByRole("button", {
    name: "Elegir vuelo"
  });

  await user.click(flights[0]);

  const hotels = screen.getAllByRole("button", {
    name: "Elegir alojamiento"
  });

  await user.click(hotels[0]);
}

describe("Detalle y seleccion de ofertas", () => {
  test("muestra opciones GraphQL y controles del planificador", async () => {
    await loadTrip();

    expect(screen.getByLabelText("Viajeros")).toHaveValue("1");
    expect(screen.getByLabelText("Habitaciones")).toHaveValue("1");

    expect(within(screen.getByLabelText("Fechas de viaje"))
      .getAllByRole("option")).toHaveLength(3);

    expect(screen.getAllByRole("article", {
      name: /^Vuelo /
    })).toHaveLength(2);

    expect(screen.getAllByRole("article", {
      name: /^Hotel /
    })).toHaveLength(2);
  });

  test("permite elegir un vuelo y completar un pack", async () => {
    const user = userEvent.setup();
    await loadTrip();
    await choosePack(user);

    expect(screen.getByText(/Itinerario de demostración completo/))
      .toBeInTheDocument();

    expect(screen.getByText("2 de 2")).toBeInTheDocument();

    expect(screen.getByRole("link", {
      name: /Continuar al pago de prueba/
    })).toBeInTheDocument();

    expect(screen.getByText(/Total con promociones/))
      .toBeInTheDocument();
  });

  test("actualiza viajeros y habitaciones mediante controles", async () => {
    const user = userEvent.setup();
    await loadTrip();

    await user.selectOptions(screen.getByLabelText("Viajeros"), "2");
    await user.selectOptions(screen.getByLabelText("Habitaciones"), "2");

    expect(screen.getByText("2 viajeros · 2 habitaciones"))
      .toBeInTheDocument();

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    expect(stored.travelers).toBe(2);
    expect(stored.rooms).toBe(2);
  });

  test("cambia fechas y elimina ofertas incompatibles", async () => {
    const user = userEvent.setup();
    await loadTrip();
    await choosePack(user);

    const select = screen.getByLabelText("Fechas de viaje");
    const next = within(select).getAllByRole("option")[1].value;

    await user.selectOptions(select, next);

    expect(screen.getByText("0 de 2")).toBeInTheDocument();

    expect(screen.queryByRole("link", {
      name: /Continuar al pago de prueba/
    })).not.toBeInTheDocument();
  });

  test("limpia el itinerario mediante su boton", async () => {
    const user = userEvent.setup();
    await loadTrip();
    await choosePack(user);

    await user.click(screen.getByRole("button", {
      name: "Limpiar mi selección"
    }));

    expect(screen.getByText("0 de 2")).toBeInTheDocument();
    expect(screen.getByText(/Aún no has elegido vuelo/))
      .toBeInTheDocument();
  });

  test("bloquea ofertas sin disponibilidad", async () => {
    const user = userEvent.setup();

    server.use(GQL.query("TravelOptions", ({ variables }) =>
      HttpResponse.json({
        data: {
          flights: fixtures.flights
            .filter(f => f.destinationId === variables.destinationId)
            .map(f => ({ ...f, available: false, seatsLeft: 0 })),
          hotels: fixtures.hotels
            .filter(h => h.destinationId === variables.destinationId)
            .map(h => ({ ...h, available: false, roomsLeft: 0 }))
        }
      })
    ));

    await loadTrip();

    const flight = screen.getAllByRole("button", {
      name: "Vuelo no disponible"
    })[0];

    const hotel = screen.getAllByRole("button", {
      name: "Alojamiento no disponible"
    })[0];

    expect(flight).toBeDisabled();
    expect(hotel).toBeDisabled();

    await user.click(flight);
    await user.click(hotel);

    expect(screen.getByText("0 de 2")).toBeInTheDocument();
  });

  test("recupera disponibilidad tras un error GraphQL", async () => {
    const user = userEvent.setup();

    server.use(GQL.query("TravelOptions", () =>
      HttpResponse.json({
        errors: [{ message: "GraphQL temporalmente caido" }]
      })
    ));

    renderApp("/destinos/kioto");

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("GraphQL temporalmente caido");

    server.resetHandlers();

    await user.click(within(alert).getByRole("button", {
      name: /Reintentar/
    }));

    await screen.findByLabelText("Fechas de viaje");

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  test("destino inexistente muestra error controlado", async () => {
    renderApp("/destinos/inexistente");

    const alert = await screen.findByRole("alert");

    expect(alert).toHaveTextContent("El destino puede no existir");
  });

  test("Mi viaje conserva el pack seleccionado", async () => {
    const user = userEvent.setup();
    await loadTrip();
    await choosePack(user);

    await user.click(screen.getByRole("link", {
      name: /Ver resumen completo/
    }));

    expect(await screen.findByText(
      /Itinerario de demostración completo/
    )).toBeInTheDocument();

    expect(window.location.pathname).toBe("/mi-viaje");
    expect(screen.getByText("2 de 2")).toBeInTheDocument();
  });

  test("Mi viaje informa cuando no existe un itinerario", () => {
    renderApp("/mi-viaje");

    expect(screen.getByRole("heading", {
      name: /Todavía no has comenzado un itinerario/
    })).toBeInTheDocument();
  });
});
