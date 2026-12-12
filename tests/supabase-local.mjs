// FIND-32/FIND-36: fuente única de la validación de URL del Supabase local.
// La usan las configuraciones de Playwright y no tiene efectos secundarios:
// importar este módulo no lee entorno ni escribe en ningún servicio.
export const HOSTS_LOCALES = ['localhost', '127.0.0.1', '::1']

/**
 * Indica si `value` es una URL HTTP del Supabase local de este checkout:
 * un host loopback permitido, sin credenciales, ruta, query ni fragmento.
 */
export function esSupabaseLocal(value) {
  let url
  try { url = value instanceof URL ? value : new URL(value) } catch { return false }
  const hostname = url.hostname.toLowerCase().replace(/^\[|\]$/g, '')
  return url.protocol === 'http:' && HOSTS_LOCALES.includes(hostname) &&
    !url.username && !url.password && url.pathname === '/' && !url.search && !url.hash
}
