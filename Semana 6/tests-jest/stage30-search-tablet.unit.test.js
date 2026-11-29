// Pruebas unitarias adaptadas de la suite original de Soarlodge.
// Ejecutadas mediante Jest, conservando las comprobaciones funcionales.

import assert from 'node:assert/strict';
import { destinations, regions } from '../server/data.mjs';
import { destinationSearchPath, filterDestinations } from '../src/lib/destinations.js';

test('Inicio abre fichas de destino y países con una sola coincidencia', () => {
  assert.equal(destinationSearchPath(' Chile ', destinations, regions), '/destinos/torres-del-paine');
  assert.equal(destinationSearchPath('JAPÓN', destinations, regions), '/destinos/kioto');
  assert.equal(destinationSearchPath('Kioto', destinations, regions), '/destinos/kioto');
  assert.equal(destinationSearchPath('Tofino', destinations, regions), '/destinos/tofino');
});


test('Las regiones aterrizan filtradas, y búsquedas plurales van a los resultados', () => {
  assert.equal(destinationSearchPath('América', destinations, regions), '/destinos?region=america#resultados');
  assert.equal(destinationSearchPath('Europa', destinations, regions), '/destinos?region=europa#resultados');
  assert.equal(destinationSearchPath('Canada', destinations, regions), '/destinos?q=Canada#resultados');
  assert.equal(destinationSearchPath('Canadá', destinations, regions), '/destinos?q=Canad%C3%A1#resultados');
  assert.equal(destinationSearchPath('playas', destinations, regions), '/destinos?q=playas#resultados');
  assert.equal(destinationSearchPath('  ', destinations, regions), '/destinos#resultados');
  assert.equal(destinationSearchPath('marte', destinations, regions), '/destinos?q=marte#resultados');
  assert.equal(filterDestinations(destinations, { region: 'america' }).length, 3);
});
