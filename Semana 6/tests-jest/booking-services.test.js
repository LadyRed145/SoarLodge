import { ENDPOINTS } from "./mocks/endpoints.js";
import { http, HttpResponse, delay } from "msw";
import { server } from "./mocks/server.js";
import fixtures from "./mocks/fixtures.json";
import {
  submitDemoBooking, readVoucher, voucherText, validateVoucher
} from "../src/lib/booking.js";

const URL = ENDPOINTS.bookings;
const payload = fixtures.bookingPayload;

describe("Servicio de reservas DEMO", () => {
  test("conserva los errores enviados por el servidor", async () => {
    server.use(http.post(URL, () =>
      HttpResponse.json({
        error: "Sin disponibilidad", code: "UNAVAILABLE"
      }, { status: 400 })
    ));

    await expect(submitDemoBooking(payload))
      .rejects.toMatchObject({ status: 400, code: "UNAVAILABLE" });
  });

  test("rechaza voucher inconsistente", async () => {
    server.use(http.post(URL, () =>
      HttpResponse.json({
        ...fixtures.voucher, total: -1
      }, { status: 201 })
    ));

    await expect(submitDemoBooking(payload))
      .rejects.toMatchObject({ code: "INVALID_VOUCHER" });
  });

  test("rechaza respuestas no JSON", async () => {
    server.use(http.post(URL, () => HttpResponse.text("Error")));

    await expect(submitDemoBooking(payload))
      .rejects.toMatchObject({ code: "INVALID_RESPONSE" });
  });

  test("detecta desconexion del servicio", async () => {
    server.use(http.post(URL, () => HttpResponse.error()));

    await expect(submitDemoBooking(payload))
      .rejects.toMatchObject({ code: "NETWORK_ERROR" });
  });

  test("detecta timeout de confirmacion", async () => {
    server.use(http.post(URL, async () => {
      await delay(100);
      return HttpResponse.json(fixtures.voucher);
    }));

    await expect(submitDemoBooking(payload, { timeoutMs: 20 }))
      .rejects.toMatchObject({ code: "TIMEOUT" });
  });

  test("recupera un voucher valido", () => {
    expect(readVoucher(JSON.stringify(fixtures.voucher)))
      .toEqual(fixtures.voucher);
  });

  test("rechaza almacenamiento corrupto", () => {
    expect(readVoucher("{")).toBeNull();
    expect(readVoucher("{}")).toBeNull();
    expect(readVoucher(null)).toBeNull();
  });

  test("rechaza folios y totales manipulados", () => {
    expect(validateVoucher({
      ...fixtures.voucher, bookingId: "INVALIDO"
    })).toBe(false);

    expect(validateVoucher({
      ...fixtures.voucher, total: fixtures.voucher.total + 1
    })).toBe(false);
  });

  test("genera texto DEMO sin datos personales", () => {
    const text = voucherText(fixtures.voucher);
    expect(text).toContain(fixtures.voucher.bookingId);
    expect(text).toContain("SIN VALIDEZ COMERCIAL");
    expect(text).not.toContain(payload.customer.email);
    expect(voucherText({})).toBe("");
  });
});
