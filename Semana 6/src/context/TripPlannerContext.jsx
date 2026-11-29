/** Mantiene un único itinerario compartido y persistido sin datos personales. */
import { readLocal, writeLocal } from '../lib/storage.js';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createPlan, readStoredPlan, STORAGE_KEY } from '../lib/planner.js';

const TripPlannerContext = createContext(null);

function loadPlan() {
  return readLocal(STORAGE_KEY, readStoredPlan, createPlan);
}

/** El plan sobrevive al cambio de rutas y a una recarga del navegador. */
export function TripPlannerProvider({ children }) {
  const [stored, setStored] = useState(loadPlan);
  useEffect(() => {
    writeLocal(STORAGE_KEY, { ...stored, notice: '' });
  }, [stored]);
  const value = useMemo(() => ({ stored, setStored }), [stored]);
  return <TripPlannerContext.Provider value={value}>{children}</TripPlannerContext.Provider>;
}

export function usePlannerStore() {
  const context = useContext(TripPlannerContext);
  if (!context) throw new Error('El planificador debe estar dentro de TripPlannerProvider.');
  return context;
}
