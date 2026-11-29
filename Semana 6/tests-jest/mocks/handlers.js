import { ENDPOINTS, GQL } from "./endpoints.js";
import { http, HttpResponse } from "msw";
import fixtures from "./fixtures.json";

const { regions, destinations, flights, hotels, bookingPayload, voucher } = fixtures;

const normalize = value => value.normalize("NFD")
  .replace(/[̀-ͯ]/g, "")
  .toLocaleLowerCase("es");

const error = (message, code, status) =>
  HttpResponse.json({ error: message, code }, { status });

function simulatedError(request) {
  const status = Number(new URL(request.url).searchParams.get("simulate"));
  return [404, 500].includes(status)
    ? error("Error HTTP simulado.", "SIMULATED_ERROR", status)
    : null;
}


export const handlers = [
  http.get(ENDPOINTS.health, ({ request }) =>
    simulatedError(request) || HttpResponse.json({
      status: "ok",
      service: "Soarlodge REST mock",
      version: "semana-5"
    })
  ),

  http.get(ENDPOINTS.regions, ({ request }) =>
    simulatedError(request) || HttpResponse.json({
      regions,
      total: regions.length
    })
  ),

  http.get(ENDPOINTS.destinations, ({ request }) => {
    const failure = simulatedError(request);
    if (failure) return failure;

    const params = new URL(request.url).searchParams;
    const region = params.get("region");
    const q = normalize((params.get("q") || "").trim());

    if (region && !regions.some(item => item.id === region)) {
      return error("La región no es válida.", "INVALID_REGION", 400);
    }

    const selected = destinations.filter(item =>
      (!region || item.region === region) &&
      (!q || normalize([
        item.name, item.country, item.location,
        ...item.activities
      ].join(" ")).includes(q))
    );

    return HttpResponse.json({
      destinations: selected,
      total: selected.length
    });
  }),

  http.get(ENDPOINTS.destination, ({ request, params }) => {
    const failure = simulatedError(request);
    if (failure) return failure;

    const destination = destinations.find(item => item.id === params.id);

    return destination
      ? HttpResponse.json({ destination })
      : error("El destino solicitado no existe.", "DESTINATION_NOT_FOUND", 404);
  }),

  GQL.query("TravelOptions", ({ variables, request }) => {
    const id = variables.destinationId;

    if (new URL(request.url).searchParams.get("simulate") === "500") {
      return HttpResponse.json({
        errors: [{ message: "Error GraphQL simulado." }]
      }, { status: 500 });
    }

    if (typeof id !== "string" || !id.trim()) {
      return HttpResponse.json({
        errors: [{ message: "destinationId inválido." }]
      }, { status: 400 });
    }

    return HttpResponse.json({
      data: {
        flights: flights.filter(item => item.destinationId === id),
        hotels: hotels.filter(item => item.destinationId === id)
      }
    });
  }),

  // El escenario de reserva usa un fixture determinista; la suite HTTP original cubre el resto.
  http.post(ENDPOINTS.bookings, async ({ request }) => {
    let body;

    try {
      body = await request.json();
    } catch {
      return error("JSON inválido.", "INVALID_JSON", 400);
    }

    const fields = [
      "destinationId", "flightId", "hotelId",
      "travelers", "rooms", "favorite", "paymentMethod"
    ];

    if (!body || !fields.every(key => body[key] === bookingPayload[key])) {
      return error("Escenario DEMO no configurado.", "INVALID_BOOKING", 400);
    }

    if (!body.customer?.name || !body.customer?.email) {
      return error("Cliente inválido.", "INVALID_CUSTOMER", 400);
    }

    return HttpResponse.json(voucher, { status: 201 });
  })
];
