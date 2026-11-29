import { render, screen, renderHook, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import BrandMark from '../src/components/BrandMark.jsx';
import DestinationCard from '../src/components/DestinationCard.jsx';
import { LoadingGrid, ErrorPanel, EmptyState } from '../src/components/ResourceStatus.jsx';
import { FavoritesProvider, useFavorites } from '../src/context/FavoritesContext.jsx';
import { usePlannerStore } from '../src/context/TripPlannerContext.jsx';
import fixtures from './mocks/fixtures.json';

test('Marca por defecto conserva identificadores únicos y referencias SVG',()=>{
  const {container}=render(<><BrandMark/><BrandMark className="custom"/></>);
  const ids=[...container.querySelectorAll('[id]')].map(x=>x.id); expect(new Set(ids).size).toBe(4);
  expect(container.querySelector('svg')).toHaveAttribute('class',''); expect(container.querySelector('.custom')).toBeInTheDocument();
});
test.each([['vuelos','Ver vuelos','#vuelos'],['hoteles','Ver hoteles','#hoteles'],[undefined,'Vuelos + hoteles','']])('Tarjeta enlaza la oferta %s', (interest,label,hash)=>{
  const destination=fixtures.destinations[0];
  const {container}=render(<MemoryRouter><FavoritesProvider><DestinationCard destination={destination} interest={interest}/><DestinationCard destination={destination} interest={interest} index={4}/></FavoritesProvider></MemoryRouter>);
  for(const link of screen.getAllByRole('link',{name:new RegExp(label.replace('+','\\+'))})) expect(link).toHaveAttribute('href',`/destinos/${destination.id}${hash}`);
  expect(container.querySelectorAll('img')[0]).toHaveAttribute('loading','eager'); expect(container.querySelectorAll('img')[1]).toHaveAttribute('loading','lazy');
});
test('Estados de recursos: valores predeterminados, 404, error genérico y vacío sin reset',()=>{
  const retry=jest.fn(); const {container,rerender}=render(<MemoryRouter><LoadingGrid/></MemoryRouter>);
  expect(screen.getByText('Buscando destinos…')).toBeInTheDocument(); expect(container.querySelectorAll('.skeleton-card')).toHaveLength(6);
  rerender(<MemoryRouter><ErrorPanel onRetry={retry}/></MemoryRouter>); expect(screen.getByText('Ocurrió un error inesperado.')).toBeInTheDocument(); fireEvent.click(screen.getByRole('button',{name:/Reintentar/})); expect(retry).toHaveBeenCalledTimes(1);
  rerender(<MemoryRouter><ErrorPanel error={{status:404,message:'No existe'}} onRetry={retry}/></MemoryRouter>); expect(screen.getByText(/El destino puede no existir/)).toBeInTheDocument();
  rerender(<EmptyState/>); expect(screen.queryByRole('button')).not.toBeInTheDocument();
});
test('Hooks de contexto rechazan uso sin proveedor',()=>{
  expect(()=>renderHook(()=>useFavorites())).toThrow('Se necesita FavoritesProvider.');
  expect(()=>renderHook(()=>usePlannerStore())).toThrow('El planificador debe estar dentro de TripPlannerProvider.');
});
