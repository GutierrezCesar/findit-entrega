import assert from 'node:assert/strict'
import test from 'node:test'
import { crearManejadorRecuperacion } from '../functions/findit-admin-recovery/handler.js'

const id = 'a0000000-0000-4000-8000-000000000001'
const origen = 'https://findit.example.invalid'
const correo = 'estudiante@example.invalid'

function fixture(cambios = {}) {
  const llamadas = []
  const manejar = crearManejadorRecuperacion({
    origen,
    verificarUsuario: async (token) => token === 'sesion-valida',
    consultarEstudiante: async (token, estudiante) => {
      assert.equal(token, 'sesion-valida')
      assert.equal(estudiante, id)
      return { data: [{ id, access_status: 'SUSPENDED' }] }
    },
    obtenerCorreo: async (estudiante) => { llamadas.push(estudiante); return correo },
    enviarCorreo: async (destinatario) => { llamadas.push(destinatario) },
    ...cambios,
  })
  return {
    llamadas,
    enviar: (token = 'sesion-valida') => manejar(new Request(origen, {
      method: 'POST',
      headers: { Origin: origen, Authorization: `Bearer ${token}` },
      body: JSON.stringify({ id, email: 'ignorado@example.invalid' }),
    })),
  }
}

test('recuperación usa el correo de Auth del estudiante suspendido y solo devuelve un acuse', async () => {
  const { enviar, llamadas } = fixture()
  const respuesta = await enviar()
  assert.equal(respuesta.status, 202)
  assert.deepEqual(await respuesta.json(), { codigo: 'SOLICITADA' })
  assert.deepEqual(llamadas, [id, correo])
})

test('recuperación deniega sesión inválida, estudiantes y administradores suspendidos antes de acceder a Auth Admin', async () => {
  const { enviar, llamadas } = fixture({
    consultarEstudiante: async () => ({ error: { code: '42501' } }),
  })
  assert.equal((await enviar('invalida')).status, 401)
  // La prueba SQL existente comprueba que la RPC devuelve 42501 para ambos roles denegados.
  assert.equal((await enviar()).status, 403)
  assert.deepEqual(llamadas, [])
})

test('recuperación distingue ficha ausente de red caída y no devuelve detalles internos', async () => {
  const vacia = fixture({ consultarEstudiante: async () => ({ data: [] }) })
  assert.equal((await vacia.enviar()).status, 404)
  assert.deepEqual(vacia.llamadas, [])
  const red = fixture({ enviarCorreo: async () => { throw new Error(correo) } })
  const respuesta = await red.enviar()
  assert.equal(respuesta.status, 503)
  assert.deepEqual(await respuesta.json(), { codigo: 'ERROR_RECUPERACION' })
})

test('recuperación conserva el límite de Auth y no reintenta el envío', async () => {
  let envios = 0
  const { enviar } = fixture({
    enviarCorreo: async () => {
      envios++
      throw Object.assign(new Error(correo), { status: 429 })
    },
  })
  const respuesta = await enviar()
  assert.equal(respuesta.status, 429)
  assert.deepEqual(await respuesta.json(), { codigo: 'LIMITE_RECUPERACION' })
  assert.equal(envios, 1)
})

test('una sesión que caduca entre Auth y la RPC no llega al correo', async () => {
  const { enviar, llamadas } = fixture({
    consultarEstudiante: async () => ({ data: null, error: { code: 'PGRST303' }, status: 401 }),
  })
  assert.equal((await enviar()).status, 401)
  assert.deepEqual(llamadas, [])
})
