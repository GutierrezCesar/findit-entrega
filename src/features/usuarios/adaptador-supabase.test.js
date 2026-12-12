import assert from 'node:assert/strict'
import test from 'node:test'
import { crearAdaptadorSupabase } from './adaptador-supabase.js'
import { crearGestionUsuarios } from './usuarios.js'

const actor = { rol: 'ADMIN', estado: 'ACTIVE' }

test('vincula las solicitudes al usuario autorizado y rechaza un cambio de sesión', async () => {
  let usuario = 'comite-a'
  const llamadas = []
  const adaptador = crearAdaptadorSupabase({
    auth: {
      async getSession() {
        return { data: { session: { user: { id: usuario }, access_token: 'token-ficticio' } } }
      },
    },
    rpc(nombre) {
      return { setHeader: (header, valor) => {
        llamadas.push([nombre, header, valor])
        return { data: [] }
      } }
    },
    functions: {
      async invoke(nombre, opciones) {
        llamadas.push([nombre, opciones.headers.Authorization])
        return { data: { codigo: 'SOLICITADA' } }
      },
    },
  }, 'comite-a')
  await adaptador.verificarAcceso()
  await adaptador.solicitarRecuperacion('a')
  usuario = 'comite-b'
  await assert.rejects(adaptador.suspenderPorIncidente('i', 'a'), { codigo: 'SIN_PERMISO' })
  assert.deepEqual(llamadas, [
    ['findit_admin_search_students', 'Authorization', 'Bearer token-ficticio'],
    ['findit-admin-recovery', 'Bearer token-ficticio'],
  ])
})

test('el adaptador distingue resultados vacíos de denegación y fallo de red', async () => {
  let resultado = { data: [], error: null }
  const adaptador = crearAdaptadorSupabase({ rpc: async () => resultado })
  const gestion = crearGestionUsuarios(adaptador, actor)
  assert.deepEqual(await gestion.buscarPerfiles(), [])
  assert.equal(await adaptador.leerPerfil('a'), null)
  assert.equal(await adaptador.leerIncidenteDePerfil('a'), null)
  assert.equal(await adaptador.leerIncidente('i', 'a'), null)
  resultado = { data: null, error: { code: '42501' } }
  await assert.rejects(gestion.buscarPerfiles(), { codigo: 'SIN_PERMISO' })
  resultado = { data: null, error: new TypeError('Failed to fetch') }
  await assert.rejects(gestion.buscarPerfiles(), { codigo: 'ERROR_LECTURA' })
})

test('pagina incidentes por perfil, proyecta campos y relee el estado tras suspender', async () => {
  let estado = 'ACTIVE'
  const registro = []
  const adaptador = crearAdaptadorSupabase({
    async rpc(nombre, parametros) {
      registro.push([nombre, parametros])
      if (nombre === 'findit_admin_student_profile') {
        return { data: [{ id: 'a', full_name: 'Alma', access_status: estado, email: 'oculto' }] }
      }
      if (nombre === 'findit_suspend_reported_student') {
        estado = 'SUSPENDED'
        return { data: null }
      }
      if (nombre === 'findit_admin_student_incidents') {
        return { data: parametros.p_offset === 25
          ? [{ id: 'buscado', description: 'Incidente', message_id: 'privado' }]
          : Array.from({ length: 25 }, (_, i) => ({ id: String(i) })) }
      }
      assert.fail(nombre)
    },
  })
  const gestion = crearGestionUsuarios(adaptador, actor)
  assert.deepEqual(await gestion.consultarIncidente('a', 'buscado'), {
    id: 'buscado', idPerfil: 'a', descripcion: 'Incidente',
  })
  const resultado = await gestion.suspender({ idPerfil: 'a', idIncidente: 'buscado', confirmada: true })
  assert.deepEqual(resultado.perfil, { id: 'a', nombre: 'Alma', estado: 'SUSPENDED' })
  assert.deepEqual(registro.slice(-2), [
    ['findit_suspend_reported_student', { p_incident: 'buscado' }],
    ['findit_admin_student_profile', { p_student: 'a' }],
  ])
})

test('la función de recuperación recibe solo el identificador y distingue permisos de red', async () => {
  let resultado = {}
  const adaptador = crearAdaptadorSupabase({
    rpc: async () => ({ data: [{ id: 'a', full_name: 'Alma', access_status: 'SUSPENDED' }] }),
    functions: {
      async invoke(nombre, opciones) {
        assert.equal(nombre, 'findit-admin-recovery')
        assert.deepEqual(opciones, { body: { id: 'a' } })
        return resultado
      },
    },
  })
  const gestion = crearGestionUsuarios(adaptador, actor)
  assert.deepEqual(await gestion.solicitarRecuperacion('a'), { solicitada: true })
  resultado = { error: { context: { status: 403 } } }
  await assert.rejects(gestion.solicitarRecuperacion('a'), { codigo: 'SIN_PERMISO' })
  resultado = { error: { context: { status: 429 } } }
  await assert.rejects(gestion.solicitarRecuperacion('a'), { codigo: 'LIMITE_RECUPERACION' })
  resultado = { error: new TypeError('Failed to fetch') }
  await assert.rejects(gestion.solicitarRecuperacion('a'), { codigo: 'ERROR_RECUPERACION' })
})
