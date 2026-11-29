/**
 * Lee un valor persistido sin interrumpir la interfaz si el almacenamiento falla.
 * @param {string} key Clave de almacenamiento.
 * @param {Function} parse Transformación y validación del valor leído.
 * @param {Function} fallback Generador del valor alternativo.
 */
export function readLocal(key, parse, fallback) {
  try {
    return parse(window.localStorage.getItem(key));
  } catch {
    return fallback();
  }
}

/** Guarda solo el valor indicado por el dominio, sin bloquear la sesión si falla. */
export function writeLocal(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* La persistencia es opcional. */
  }
}
