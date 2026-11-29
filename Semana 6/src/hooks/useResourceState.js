import { useEffect, useState } from 'react';

/**
 * Gestiona el ciclo de una consulta y descarta respuestas de efectos desmontados.
 * @param {string|null} key Identidad del recurso.
 * @param {Function} load Función de carga estable que recibe la opción force.
 * @param {object} options Control de habilitación y estado inactivo.
 */
export function useResourceState(key, load, { enabled = true, idleWhenDisabled = false } = {}) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ key, status: 'loading', data: null, error: null });

  useEffect(() => {
    if (!enabled) return undefined;
    let active = true;
    load({ force: attempt > 0 }).then(
      (data) => {
        if (active) setState({ key, status: 'success', data, error: null });
      },
      (error) => {
        if (active) setState({ key, status: 'error', data: null, error });
      },
    );
    return () => {
      active = false;
    };
  }, [key, load, enabled, attempt]);

  const retry = () => {
    setState({ key, status: 'loading', data: null, error: null });
    setAttempt((value) => value + 1);
  };
  // No mostrar resultados de una consulta anterior al cambiar la clave.
  const current = !enabled && idleWhenDisabled
    ? { status: 'idle', data: null, error: null }
    : state.key === key ? state : { status: 'loading', data: null, error: null };
  return { status: current.status, data: current.data, error: current.error, retry };
}
