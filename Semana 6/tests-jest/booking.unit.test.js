// Pruebas unitarias adaptadas de la suite original de Soarlodge.
// Ejecutadas mediante Jest, conservando las comprobaciones funcionales.

import assert from 'node:assert/strict';
import { BookingError, createDemoBooking } from '../server/bookings.mjs';
import { flights, hotels } from '../server/travel-data.mjs';
import { calculateTripPrice } from '../src/lib/pricing.js';
import { normalizeFavorites, toggleFavorite } from '../src/lib/favorites.js';
import { validateVoucher, voucherText, readVoucher } from '../src/lib/booking.js';

const flight = flights.find((v) => v.destinationId === 'kioto' && v.available);
const hotel = hotels.find((v) => v.destinationId === 'kioto' && v.available && v.checkIn === flight.departureDate);
const valid = () => ({ destinationId: 'kioto', flightId: flight.id, hotelId: hotel.id,
  travelers: 2, rooms: 1, favorite: true, paymentMethod: 'demo-card',
  customer: { name: 'Prueba Viaje', email: 'prueba@example.com' }, total: 1 });

test('Favoritos elimina duplicados, rechaza IDs corruptos y alterna guardado', () => {
  assert.deepEqual(normalizeFavorites(['kioto', 'kioto', '../hack', 12, 'bali']), ['kioto', 'bali']);
  assert.deepEqual(toggleFavorite(['kioto'], 'kioto'), []);
  assert.deepEqual(toggleFavorite([], 'bali'), ['bali']);
  assert.deepEqual(toggleFavorite([], '../foo'), []);
});

test('Pack calcula viajes para pasajeros y habitaciones con 8% + 3% sobre subtotal', () => {
  const p = calculateTripPrice({ flight, hotel, travelers: 2, rooms: 1, favorite: true });
  assert.equal(p.flightTotal, flight.price * 2);
  assert.equal(p.hotelTotal, hotel.nightlyPrice * 7);
  assert.equal(p.packageDiscount, Math.round(p.subtotal * .08));
  assert.equal(p.favoriteDiscount, Math.round(p.subtotal * .03));
  assert.equal(p.total, p.subtotal - p.packageDiscount - p.favoriteDiscount);
});

test('Sin favorito aplica solo el 8%, sin cambiar el subtotal', () => {
  const withFav = calculateTripPrice({ flight, hotel, favorite: true });
  const noFav = calculateTripPrice({ flight, hotel, favorite: false });
  assert.equal(noFav.favoriteDiscount, 0);
  assert.equal(noFav.subtotal, withFav.subtotal);
  assert.equal(noFav.total, withFav.total + withFav.favoriteDiscount);
});

test('No calcula precios de fechas incompatibles ni grupos inválidos', () => {
  assert.equal(calculateTripPrice({ flight, hotel: hotels.find((v) => v.destinationId === 'kioto' && v.checkIn !== flight.departureDate) }), null);
  assert.equal(calculateTripPrice({ flight, hotel, travelers: 0 }), null);
  assert.equal(calculateTripPrice({ flight, hotel, rooms: 10 }), null);
});

test('Voucher se valida y tiene totales coherentes, sin datos privados', () => {
  const voucher = createDemoBooking(valid());
  assert.ok(readVoucher(JSON.stringify(voucher)));
  assert.equal(readVoucher('not json'), null);
  assert.equal(validateVoucher({ ...voucher, total: 2 }), false);
  const txt = voucherText(voucher);
  assert.match(txt, /TOTAL DEMO/);
  assert.match(txt, /SIN VALIDEZ COMERCIAL/);
  assert.doesNotMatch(txt, /prueba@example\.com/);
});

test('Un vuelo por separado permite checkout, sin promociones de pack', () => {
  const data = createDemoBooking({ ...valid(), hotelId: null });
  assert.equal(data.flight.id, flight.id);
  assert.equal(data.hotel, null);
  assert.equal(data.total, flight.price * 2);
  assert.equal(data.packageDiscount, 0);
  assert.equal(data.favoriteDiscount, 0);
  assert.ok(validateVoucher(data));
  assert.match(voucherText(data), /Vuelo:/);
  assert.doesNotMatch(voucherText(data), /Hotel:/);
});

test('Un hotel por separado permite checkout, sin promociones de pack', () => {
  const data = createDemoBooking({ ...valid(), flightId: null });
  assert.equal(data.flight, null);
  assert.equal(data.hotel.id, hotel.id);
  assert.equal(data.total, hotel.nightlyPrice * 7);
  assert.equal(data.packageDiscount, 0);
  assert.ok(validateVoucher(data));
  assert.match(voucherText(data), /Hotel:/);
  assert.doesNotMatch(voucherText(data), /Vuelo:/);
});

test('Sin vuelo ni alojamiento no se puede confirmar, ni calcular precios', () => {
  assert.throws(() => createDemoBooking({ ...valid(), flightId: null, hotelId: null }), BookingError);
  assert.equal(calculateTripPrice({}), null);
});
