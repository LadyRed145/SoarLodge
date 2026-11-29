import { screen, waitFor } from '@testing-library/react';
import { renderApp } from './config/render-app.jsx';
import { motifsForPath } from '../src/lib/destination-motifs.js';
import { atmosphereForPath } from '../src/lib/atmosphere.js';
import { destinationVisual, hotelVisual } from '../src/lib/visuals.js';
import { cleanTravelerNameInput, validTravelerName, validTravelerEmail } from '../src/lib/customer-validation.js';
import { routeControlPoints } from '../src/lib/flight-routes.js';
import { peekPosition } from '../src/lib/trip-sky-choreography.js';
import { createPlan, getTravelPeriods, filterOffersByPeriod, updatePlannerSettings, canChooseOffer, STORAGE_KEY } from '../src/lib/planner.js';
import { requestGraphQL, requestJSON } from '../src/lib/api.js';
import { server } from './mocks/server.js';
import { HttpResponse } from 'msw';
import { GQL } from './mocks/endpoints.js';

test('Rutas decorativas desconocidas o malformadas no muestran motivos ajenos',()=>{
  expect(motifsForPath()).toBeNull(); expect(motifsForPath('/destinos/%E0%A4%A')).toBeNull();
  expect(motifsForPath('/destinos/no-existe')).toBeNull(); expect(atmosphereForPath()).toBeNull();
  expect(destinationVisual('desconocido')).toEqual({src:'/destinations/desconocido.svg',fallback:'/destinations/desconocido.svg',credit:'Ilustración Soarlodge'});
  expect(hotelVisual()).toEqual(hotelVisual('hotel-1'));
});
test('Geometría tolera dimensiones vacías y rechaza rutas o nubes desconocidas',()=>{
  expect(routeControlPoints('horizontal',0,0)).toHaveLength(4);
  expect(()=>routeControlPoints('desconocida',0,0)).toThrow(RangeError);
  expect(Number.isFinite(peekPosition('mint',0.5,0,0).x)).toBe(true);
  expect(()=>peekPosition('desconocida',0.5,0,0)).toThrow(RangeError);
});
test('Validaciones rechazan tipos y límites de entrada inválidos',()=>{
  expect(cleanTravelerNameInput(null)).toBe(''); expect(validTravelerName(null)).toBe(false);
  expect(validTravelerName('A'.repeat(91))).toBe(false); expect(validTravelerEmail(null)).toBe(false);
  expect(validTravelerEmail('a'.repeat(65)+'@example.com')).toBe(false);
  expect(validTravelerEmail('a@'+ 'b'.repeat(64)+'.com')).toBe(false);
  expect(validTravelerEmail('a@example.com ')).toBe(false);
});
test('Planificador tolera listas omitidas y no acepta campos desconocidos',()=>{
  const plan=createPlan(); expect(getTravelPeriods()).toEqual([]); expect(filterOffersByPeriod()).toEqual([]);
  expect(canChooseOffer('otro',{available:true})).toBe(false);
  expect(updatePlannerSettings(plan,'otro',3)).toBe(plan);
  expect(updatePlannerSettings(plan,'period','2027-01-01')).toBe(plan);
});
test('GraphQL informa errores sin mensaje y rechaza datos array o nulos',async()=>{
  const reply=body=>async()=>new Response(JSON.stringify(body),{headers:{'Content-Type':'application/json'}});
  await expect(requestGraphQL('query',{}, {fetchImpl:reply({errors:[{}]})})).rejects.toMatchObject({code:'GRAPHQL_ERROR',message:'La consulta GraphQL devolvió un error.'});
  for(const body of [null,{data:null},{data:[]}]) await expect(requestGraphQL('query',{}, {fetchImpl:reply(body)})).rejects.toMatchObject({code:'INVALID_RESPONSE'});
  await expect(requestJSON('/api/destinations',{fetchImpl:async()=>{throw null;}})).rejects.toMatchObject({code:'NETWORK_ERROR'});
});
test.each([['lisboa','Europa'],['marrakech','África'],['sydney','Oceanía']])('Ficha %s presenta su región',async(id,region)=>{
  renderApp('/destinos/'+id); await screen.findByLabelText('Fechas de viaje');
  expect(screen.getByLabelText('Información del destino')).toHaveTextContent(region);
});
test('Enlace a hoteles espera la disponibilidad antes de desplazar la ficha',async()=>{
  renderApp('/destinos/kioto#hoteles'); await screen.findByLabelText('Fechas de viaje');
  await waitFor(()=>expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({behavior:'instant',block:'start'}));
});
test('Mi viaje muestra error de destino guardado',async()=>{
  localStorage.setItem(STORAGE_KEY,JSON.stringify(createPlan('no-existe')));
  renderApp('/mi-viaje'); expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar esta ruta');
});
test('Mi viaje muestra error de disponibilidad guardada',async()=>{
  localStorage.setItem(STORAGE_KEY,JSON.stringify(createPlan('kioto')));
  server.use(GQL.query('TravelOptions',()=>HttpResponse.json({errors:[{message:'Sin servicio'}]})));
  renderApp('/mi-viaje'); expect(await screen.findByRole('alert')).toHaveTextContent('Sin servicio');
});
