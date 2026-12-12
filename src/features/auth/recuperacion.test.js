import test from 'node:test'
import { AuthSessionMissingError } from '@supabase/supabase-js'
import { Buffer } from 'node:buffer'
import assert from 'node:assert/strict'
import { crearClienteRecuperacion, capturarRecuperacion, guardarNuevaContrasena, validarRecuperacion, cerrarSesionRecuperacion } from './recuperacion.js'

test('captura el fragmento de recuperación y elimina credenciales del historial', () => {
  let replaced
  const recovery = capturarRecuperacion({ href: 'https://example.invalid/?recovery=1#access_token=secreto&refresh_token=renovar&type=recovery' },
    { replaceState: (_state, _title, url) => { replaced = String(url) } })
  assert.deepEqual(recovery.tokens, { access_token: 'secreto', refresh_token: 'renovar' })
  assert.equal(replaced, 'https://example.invalid/?recovery=1#/restablecer')
  assert.equal(capturarRecuperacion({ href: 'https://example.invalid/#/login' }, {}), null)
})

test('no reutiliza sesiones guardadas ante enlaces ausentes o vencidos', async () => {
  for (const hash of ['/restablecer', 'error=access_denied&type=recovery', 'access_token=x&type=recovery']) {
    const recovery = capturarRecuperacion({ href: `https://example.invalid/?recovery=1#${hash}` }, { replaceState() {} })
    assert.equal(recovery.tokens, null)
    await assert.rejects(validarRecuperacion({}, recovery.tokens), /ENLACE_INVALIDO/)
  }
})

test('valida sesión con Auth y no permite contraseñas cortas o distintas', async () => {
  const tokens = { access_token: `e30.${Buffer.from(JSON.stringify({ exp: 4102444800 })).toString('base64url')}.dGVzdA`, refresh_token: 'y' }
  const client = { auth: { async setSession(value) { assert.deepEqual(value, tokens); return { data: { session: {} } } } } }
  await validarRecuperacion(client, tokens)
  await assert.rejects(guardarNuevaContrasena({}, 'corta', 'corta'), /8 caracteres/)
  await assert.rejects(guardarNuevaContrasena({}, 'contraseña1', 'contraseña2'), /no coinciden/)
})

test('solo actualiza la contraseña y clasifica errores sin exponerlos', async () => {
  const client = { auth: { async updateUser(value) { assert.deepEqual(value, { password: 'segura-1234' }); return {} } } }
  await guardarNuevaContrasena(client, 'segura-1234', 'segura-1234')
  for (const [error, expected] of [
    [{ status: 401 }, /ENLACE_INVALIDO/], [{ status: 503 }, /No se pudo guardar/],
    [{ status: 422, code: 'same_password' }, /distinta/],
  ]) {
    client.auth.updateUser = async () => ({ error })
    await assert.rejects(guardarNuevaContrasena(client, 'segura-1234', 'segura-1234'), expected)
  }
})

test('rechaza JWT vencido o sin expiración antes de que Auth pueda renovarlo', async () => {
  for (const exp of [1, undefined, '4102444800']) {
    const access_token = `e30.${Buffer.from(JSON.stringify({ exp })).toString('base64url')}.dGVzdA`
    await assert.rejects(validarRecuperacion({ auth: { setSession() { assert.fail('No debe renovar') } } }, { access_token, refresh_token: 'vigente' }), /ENLACE_INVALIDO/)
  }
})

test('reintenta la revocación real aunque signOut local haya borrado la sesión', async () => {
  const calls = []
  const client = { auth: {
    async getSession() { return { data: { session: { access_token: 'temporal' } } } },
    async signOut() { calls.push('local'); return { error: Error('503') } },
    admin: { async signOut(token, scope) { calls.push([token, scope]); return { error: null } } },
  } }
  await assert.rejects(cerrarSesionRecuperacion(client), /503/)
  await cerrarSesionRecuperacion(client)
  assert.deepEqual(calls, ['local', ['temporal', 'local']])
})

test('el cliente aislado tampoco renueva si el JWT vence dentro del SDK', async () => {
  const client = crearClienteRecuperacion({ VITE_SUPABASE_URL: 'http://127.0.0.1:1', VITE_SUPABASE_PUBLISHABLE_KEY: 'ficticia' })
  const access_token = `e30.${Buffer.from(JSON.stringify({ exp: 1 })).toString('base64url')}.dGVzdA`
  const { data, error } = await client.auth.setSession({ access_token, refresh_token: 'no-enviar' })
  assert.equal(error.status, 401)
  assert.equal(data.session, null)
})

test('un reintento ya revocado es idempotente; otros 401/403 y 5xx siguen siendo errores', async () => {
  for (const [status, code, success] of [[400, undefined, true], [403, 'session_not_found', true], [403, 'bad_jwt', false], [401, 'bad_jwt', false], [503, 'unexpected_failure', false]]) {
    const client = { auth: {
      async getSession() { return { data: { session: { access_token: 'temporal' } } } },
      async signOut() { return { error: Error('503') } },
      admin: { async signOut() { return { error: status === 400 ? new AuthSessionMissingError() : { status, code } } } },
    } }
    await assert.rejects(cerrarSesionRecuperacion(client), /503/)
    if (success) await cerrarSesionRecuperacion(client)
    else await assert.rejects(cerrarSesionRecuperacion(client), error => error.status === status && error.code === code)
  }
})
