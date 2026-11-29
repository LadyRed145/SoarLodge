import { useApiResource } from './useApiResource.js';
import { useTravelOptions } from './useTravelOptions.js';

/** Recupera en paralelo el destino REST y las ofertas GraphQL del itinerario. */
export function useTripResources(destinationId) {
  const destination = useApiResource(destinationId ? `/api/destinations/${encodeURIComponent(destinationId)}` : null);
  const travel = useTravelOptions(destinationId);
  return { destination, travel };
}
