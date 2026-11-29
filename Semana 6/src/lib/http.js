/**
 * Ejecuta una operación HTTP con un límite que incluye la lectura del cuerpo.
 * @param {number} timeoutMs Límite en milisegundos.
 * @param {Function} operation Operación asíncrona que recibe la señal de aborto.
 * @returns {Promise<*>} Resultado de la operación.
 */
export async function withRequestTimeout(timeoutMs, operation) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await operation(controller.signal);
  } finally {
    clearTimeout(timer);
  }
}

/** REST y GraphQL aceptan tipos JSON sin distinguir mayúsculas; reservas conserva su contrato previo. */
export function hasJSONContent(response, caseSensitive = false) {
  const contentType = response.headers?.get('content-type') ?? '';
  return (caseSensitive ? contentType : contentType.toLowerCase()).includes('application/json');
}
