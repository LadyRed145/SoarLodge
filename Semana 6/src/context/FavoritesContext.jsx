/** Mantiene favoritos compartidos entre vistas y sincroniza su persistencia local. */
import { readLocal, writeLocal } from '../lib/storage.js';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { FAVORITES_KEY, normalizeFavorites, toggleFavorite } from '../lib/favorites.js';
const FavoritesContext = createContext(null);
function initial() {
  return readLocal(FAVORITES_KEY, (raw) => normalizeFavorites(JSON.parse(raw || '[]')), () => []);
}
/** Comparte los favoritos y persiste únicamente identificadores de destinos. */
export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState(initial);
  useEffect(() => {
    writeLocal(FAVORITES_KEY, favorites);
  }, [favorites]);
  const value = useMemo(() => ({ favorites, isFavorite: (id) => favorites.includes(id),
    toggle: (id) => setFavorites((previous) => toggleFavorite(previous, id)) }), [favorites]);
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}
export function useFavorites() {
  const value = useContext(FavoritesContext);
  if (!value) throw new Error('Se necesita FavoritesProvider.');
  return value;
}
