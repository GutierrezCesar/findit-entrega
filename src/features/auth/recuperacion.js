import { createClient, isAuthSessionMissingError } from '@supabase/supabase-js'

const revocacionesPendientes = new WeakMap()
let clienteRecuperacion

export function crearClienteRecuperacion(env = import.meta.env) {
  const url = env.VITE_SUPABASE_URL?.trim()
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
  if (!url || !key) return null
  return clienteRecuperacion ??= createClient(url, key, {
    // Tampoco renovar si vence entre la comprobación y una operación del SDK.
    global: { fetch: (input, init) => {
      if (new URL(String(input)).searchParams.get('grant_type') === 'refresh_token') {
        return Promise.resolve(new Response(JSON.stringify({ code: 'bad_jwt', message: 'Recovery expired' }), {
          status: 401, headers: { 'content-type': 'application/json' },
        }))
      }
      return fetch(input, init)
    } },
    auth: {
      persistSession: false, autoRefreshToken: false, detectSessionInUrl: false,
      storageKey: 'findit-password-recovery',
    },
  })
}

// Capturar antes de crear el cliente: Auth y el router comparten el fragmento.
export function capturarRecuperacion(location, history) {
  const url = new URL(location.href)
  const params = new URLSearchParams(url.hash.slice(1))
  if (url.searchParams.get('recovery') !== '1' && params.get('type') !== 'recovery'
    && url.hash !== '#/restablecer') return null
  const tokens = !params.has('error') && params.get('type') === 'recovery'
    && params.get('access_token') && params.get('refresh_token')
    ? { access_token: params.get('access_token'), refresh_token: params.get('refresh_token') } : null
  url.searchParams.delete('error_description')
  url.hash = '/restablecer'
  history.replaceState(null, '', url)
  return { tokens }
}

export async function validarRecuperacion(client, tokens) {
  try {
    const payload = JSON.parse(atob(tokens.access_token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/')))
    if (typeof payload.exp !== 'number' || !Number.isFinite(payload.exp) || payload.exp <= Date.now() / 1000) throw Error()
  } catch { throw Error('ENLACE_INVALIDO') }
  const { data, error } = await client.auth.setSession(tokens)
  if (error || !data.session) throw Error('ENLACE_INVALIDO')
  return data.session
}

export async function guardarNuevaContrasena(client, password, confirmation) {
  if (password.length < 8) throw Error('La contraseña debe tener al menos 8 caracteres.')
  if (password !== confirmation) throw Error('Las contraseñas no coinciden.')
  const { error } = await client.auth.updateUser({ password })
  if (error) {
    if ([401, 403].includes(error.status) || ['bad_jwt', 'session_not_found', 'refresh_token_not_found'].includes(error.code)) throw Error('ENLACE_INVALIDO')
    throw Error(error.code === 'same_password'
      ? 'Elige una contraseña distinta de la anterior.'
      : error.code === 'weak_password' ? 'Elige una contraseña más segura, con letras, números y símbolos.'
      : 'No se pudo guardar la contraseña. Revisa la conexión y vuelve a intentarlo.')
  }
}

// Conservar el JWT solo en memoria: signOut local lo elimina incluso si falla el servidor.
export async function cerrarSesionRecuperacion(client) {
  let token = revocacionesPendientes.get(client)
  const retry = Boolean(token)
  let result
  if (token) {
    result = await client.auth.admin.signOut(token, 'local')
  } else {
    const { data, error } = await client.auth.getSession()
    if (error) throw error
    token = data.session?.access_token
    if (token) revocacionesPendientes.set(client, token)
    result = await client.auth.signOut({ scope: 'local' })
  }
  if (result.error && result.error.code !== 'session_not_found'
    && !(retry && isAuthSessionMissingError(result.error))) throw result.error
  revocacionesPendientes.delete(client)
}
