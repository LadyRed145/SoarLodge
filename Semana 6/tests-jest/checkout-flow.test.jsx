import { ENDPOINTS } from "./mocks/endpoints.js";
import {
  screen
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse, delay } from "msw";
import { server } from "./mocks/server.js";
import { renderApp } from "./config/render-app.jsx";
import fixtures from "./mocks/fixtures.json";
import { VOUCHER_KEY } from "../src/lib/booking.js";
import { STORAGE_KEY, createPlan } from "../src/lib/planner.js";

const payload = fixtures.bookingPayload;
const voucher = fixtures.voucher;
const BOOKING_URL = ENDPOINTS.bookings;

function savePlan() {
  const flight = fixtures.flights.find(f => f.id === payload.flightId);

  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    ...createPlan(),
    destinationId: payload.destinationId,
    period: flight.departureDate,
    flightId: payload.flightId,
    hotelId: payload.hotelId,
    travelers: payload.travelers,
    rooms: payload.rooms
  }));
}

const confirm = () => screen.getByRole("button", {
  name: /Confirmar compra de prueba/
});

async function loadCheckout() {
  savePlan();
  renderApp("/checkout");
  await screen.findByPlaceholderText("Tu nombre");
}

async function fillCustomer(user) {
  await user.type(screen.getByPlaceholderText("Tu nombre"),
    payload.customer.name);

  await user.type(screen.getByPlaceholderText("correo@ejemplo.com"),
    payload.customer.email);

  await user.click(screen.getByRole("checkbox"));
}

describe("Checkout DEMO", () => {
  test("sin itinerario solicita elegir un destino", () => {
    renderApp("/checkout");

    expect(screen.getByRole("heading", {
      name: "Primero, elige tu aventura"
    })).toBeInTheDocument();
  });

  test("requiere aceptar las condiciones de demostracion", async () => {
    const user = userEvent.setup();
    await loadCheckout();

    expect(confirm()).toBeDisabled();

    await user.click(screen.getByRole("checkbox"));
    expect(confirm()).toBeEnabled();

    await user.click(screen.getByRole("checkbox"));
    expect(confirm()).toBeDisabled();
  });

  test("filtra nombres incorrectos y muestra errores de correo", async () => {
    const user = userEvent.setup();
    await loadCheckout();

    const name = screen.getByPlaceholderText("Tu nombre");
    const email = screen.getByPlaceholderText("correo@ejemplo.com");

    await user.type(name, "123");
    await user.tab();

    expect(name).toHaveValue("");
    expect(name).toHaveAttribute("aria-invalid", "true");

    await user.type(email, "correo-invalido");
    await user.tab();

    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText(/Ingresa un correo válido/))
      .toBeInTheDocument();
  });

  test("permite seleccionar el metodo de pago ficticio", async () => {
    const user = userEvent.setup();
    await loadCheckout();

    const transfer = screen.getByRole("radio", {
      name: /Transferencia simulada/
    });

    await user.click(transfer);

    expect(transfer).toBeChecked();

    expect(screen.getByRole("radio", {
      name: /Tarjeta simulada/
    })).not.toBeChecked();
  });

  test("confirma una reserva DEMO y persiste el voucher", async () => {
    const user = userEvent.setup();
    await loadCheckout();
    await fillCustomer(user);

    await user.click(confirm());

    expect(await screen.findByRole("heading", {
      name: /Tu próxima historia ya tiene destino/
    })).toBeInTheDocument();

    expect(window.location.pathname)
      .toBe("/comprobante/" + voucher.bookingId);

    expect(JSON.parse(localStorage.getItem(VOUCHER_KEY)))
      .toEqual(voucher);

    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).flightId)
      .toBeNull();

    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).hotelId)
      .toBeNull();
  });

  test("recupera checkout tras una reserva rechazada", async () => {
    const user = userEvent.setup();

    server.use(http.post(BOOKING_URL, () =>
      HttpResponse.json({
        error: "Sin disponibilidad temporal",
        code: "UNAVAILABLE"
      }, { status: 400 })
    ));

    await loadCheckout();
    await fillCustomer(user);
    await user.click(confirm());

    expect(await screen.findByRole("alert"))
      .toHaveTextContent("Sin disponibilidad temporal");

    expect(localStorage.getItem(VOUCHER_KEY)).toBeNull();

    server.resetHandlers();

    await user.click(confirm());

    await screen.findByRole("heading", {
      name: /Tu próxima historia ya tiene destino/
    });
  });

  test("evita duplicar peticiones durante la confirmacion", async () => {
    const user = userEvent.setup();
    let calls = 0;

    server.use(http.post(BOOKING_URL, async () => {
      calls++;
      await delay(100);
      return HttpResponse.json(voucher, { status: 201 });
    }));

    await loadCheckout();
    await fillCustomer(user);

    await user.click(confirm());

    const pending = screen.getByRole("button", {
      name: /Generando comprobante/
    });

    expect(pending).toBeDisabled();
    await user.click(pending);

    await screen.findByRole("heading", {
      name: /Tu próxima historia ya tiene destino/
    });

    expect(calls).toBe(1);
  });
});

describe("Voucher y recuperacion", () => {
  test("recupera comprobante valido desde almacenamiento", () => {
    localStorage.setItem(VOUCHER_KEY, JSON.stringify(voucher));
    renderApp("/comprobante/" + voucher.bookingId);

    expect(screen.getByText(voucher.bookingId)).toBeInTheDocument();

    expect(screen.getByText("SIN VALIDEZ COMERCIAL"))
      .toBeInTheDocument();

    expect(screen.getByRole("region", {
      name: "Detalle del vuelo simulado"
    })).toBeInTheDocument();

    expect(screen.getByRole("region", {
      name: "Detalle del alojamiento simulado"
    })).toBeInTheDocument();
  });

  test("muestra un comprobante no disponible si el folio no coincide", () => {
    localStorage.setItem(VOUCHER_KEY, JSON.stringify(voucher));
    renderApp("/comprobante/SOAR-FFFFFFFF");

    expect(screen.getByRole("heading", {
      name: "Comprobante no disponible"
    })).toBeInTheDocument();
  });

  test("permite imprimir el comprobante DEMO", async () => {
    const user = userEvent.setup();

    localStorage.setItem(VOUCHER_KEY, JSON.stringify(voucher));
    renderApp("/comprobante/" + voucher.bookingId);

    const print = jest.spyOn(window, "print").mockImplementation(() => {});

    await user.click(screen.getByRole("button", {
      name: /Imprimir/
    }));

    expect(print).toHaveBeenCalledTimes(1);
  });

  test("Mi viaje permite recuperar el ultimo voucher", async () => {
    const user = userEvent.setup();

    localStorage.setItem(VOUCHER_KEY, JSON.stringify(voucher));
    renderApp("/mi-viaje");

    await user.click(screen.getByRole("link", {
      name: /Ver último voucher/
    }));

    expect(screen.getByText(voucher.bookingId)).toBeInTheDocument();
  });
});
