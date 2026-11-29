import { useCallback, useMemo } from 'react';
import { ApiError, getGraphQLResource } from '../lib/api.js';
import { useResourceState } from './useResourceState.js';

/** Adaptador GraphQL: estabiliza variables y valida cada respuesta antes de mostrarla. */
export function useGraphQLResource(query, variables, validate, enabled = true) {
  const variablesKey = JSON.stringify(variables);
  const stableVariables = useMemo(() => JSON.parse(variablesKey), [variablesKey]);
  const requestKey = `${query}\n${variablesKey}`;
  const load = useCallback(async (options) => {
    const data = await getGraphQLResource(query, stableVariables, options);
    if (validate && !validate(data)) {
      throw new ApiError('GraphQL devolvió vuelos u hoteles incompletos.', { code: 'INVALID_RESPONSE' });
    }
    return data;
  }, [query, stableVariables, validate]);
  return { requestKey, ...useResourceState(requestKey, load, { enabled, idleWhenDisabled: true }) };
}
