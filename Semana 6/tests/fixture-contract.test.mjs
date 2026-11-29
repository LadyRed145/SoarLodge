import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { destinations, regions } from '../server/data.mjs';
import { flights, hotels } from '../server/travel-data.mjs';
import { createDemoBooking } from '../server/bookings.mjs';

// La instantánea es independiente de los handlers MSW. Si cambia el catálogo,
// esta prueba obliga a revisar explícitamente los datos usados por la interfaz.
const fixtures = JSON.parse(readFileSync(new URL('../tests-jest/mocks/fixtures.json', import.meta.url), 'utf8'));

test('Los fixtures MSW coinciden con los catálogos REST y GraphQL', () => {
  for (const [key, expected] of Object.entries({ destinations, regions, flights, hotels })) {
    assert.deepEqual(fixtures[key], expected, `Fixture desactualizado: ${key}`);
  }
});

test('El voucher fijo conserva el contrato de reserva del servidor', () => {
  const actual = createDemoBooking(fixtures.bookingPayload);
  const { bookingId, createdAt } = fixtures.voucher;
  assert.match(bookingId, /^SOAR-[0-9A-F]{8}$/);
  assert.ok(Number.isFinite(Date.parse(createdAt)));
  assert.deepEqual({ ...actual, bookingId, createdAt }, fixtures.voucher);
  assert.ok(!Object.hasOwn(fixtures.voucher, 'customer'));
});
