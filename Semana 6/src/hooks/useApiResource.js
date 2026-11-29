import { useCallback } from 'react';
import { getResource } from '../lib/api.js';
import { useResourceState } from './useResourceState.js';

/** Adaptador REST: conserva la ruta y el estado de carga cuando no hay endpoint. */
export function useApiResource(path) {
  const load = useCallback((options) => getResource(path, options), [path]);
  return { path, ...useResourceState(path, load, { enabled: Boolean(path) }) };
}
