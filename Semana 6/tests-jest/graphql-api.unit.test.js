// Pruebas unitarias adaptadas de la suite original de Soarlodge.
// Ejecutadas mediante Jest, conservando las comprobaciones funcionales.

import assert from "node:assert/strict";
import { validateTravelOptions } from "../src/lib/travel-options.js";

import { executeGraphQL } from '../server/graphql-engine.mjs';

const query = `query TravelOptions($destinationId: ID!) {
  flights(destinationId: $destinationId) { id destinationId airline flightNumber origin arrival departureDate returnDate price currency available seatsLeft }
  hotels(destinationId: $destinationId) { id destinationId name location checkIn checkOut nightlyPrice currency amenities available roomsLeft }
}`;

test('El contrato de disponibilidad detecta cupos contradictorios y tarifas incompletas', () => {
  const data = executeGraphQL(query, { destinationId: 'banff' });
  assert.equal(validateTravelOptions(data, 'banff'), true);
  assert.equal(validateTravelOptions({ ...data, hotels: [{ ...data.hotels[0], roomsLeft: 0 }] }, 'banff'), false);
  assert.equal(validateTravelOptions({ ...data, flights: [{ ...data.flights[0], price: -20 }] }, 'banff'), false);
  assert.equal(validateTravelOptions(data, 'kioto'), false);
});
