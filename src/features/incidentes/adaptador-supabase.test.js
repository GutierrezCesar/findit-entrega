import assert from 'node:assert/strict'
import test from 'node:test'
import { crearAdaptadorSupabase } from './adaptador-supabase.js'

const inicial = { id: 'i', description: 'Solicitud de datos', evidence_path: 'i/capture',
  created_at: '2026-12-08T11:00:00Z', resolved_at: null, resolution: null }
const estado = { ...inicial, resolved_at: '2026-12-09T11:00:00Z', resolution: 'Revisado' }

function clienteComite({ conflicto = false, desaparece = false, falloRpc, falloLectura, decision = estado } = {}) {
  let fila = { ...inicial }
  const llamadas = []
  const cliente = {
    auth: { getSession: async () => ({ data: { session: { user: { id: 'a' }, access_token: 'token-demo' } } }) },
    rpc(nombre, parametros) {
      assert.ok(['findit_committee_incidents', 'findit_resolve_incident', 'findit_incident_context'].includes(nombre))
      llamadas.push([nombre, parametros])
      const consulta = {
        setHeader(header, valor) {
          assert.equal(header, 'Authorization')
          assert.equal(valor, 'Bearer token-demo')
          return consulta
        },
        order() { return consulta },
        range() { return consulta },
        eq(campo, id) {
          assert.equal(campo, 'id')
          assert.equal(id, 'i')
          return consulta
        },
        async maybeSingle() {
          if (nombre === 'findit_incident_context') {
            assert.deepEqual(parametros, { p_incident: 'i' })
            return { data: { report_title: 'Billetera', message_content: 'Mensaje seleccionado', sender_id: 'remitente' } }
          }
          if (falloLectura) throw falloLectura
          return { data: fila }
        },
        then(ok, fallo) {
          if (nombre === 'findit_committee_incidents') return Promise.resolve({ data: fila ? [fila] : [] }).then(ok, fallo)
          assert.deepEqual(parametros, { p_incident: 'i', p_resolution: 'Revisado' })
          fila = desaparece ? null : decision
          if (falloRpc instanceof Error) return Promise.reject(falloRpc).then(ok, fallo)
          if (falloRpc) return Promise.resolve(falloRpc).then(ok, fallo)
          return Promise.resolve(conflicto ? { error: { code: '55000' } } : { data: null }).then(ok, fallo)
        },
      }
      return consulta
    },
    storage: { from(bucket) {
      assert.equal(bucket, 'incident-evidence')
      return { setHeader(nombre, valor) {
        assert.equal(nombre, 'Authorization')
        assert.equal(valor, 'Bearer token-demo')
        return this
      }, async download(ruta, transformacion, opciones) {
        assert.equal(ruta, 'i/capture')
        assert.equal(opciones.cache, 'no-store')
        return { data: new Blob(['captura']) }
      } }
    } },
  }
  return { cliente, llamadas }
}

test('lee solo la proyección autorizada y descarga la evidencia del bucket privado', async () => {
  const { cliente } = clienteComite()
  const adaptador = crearAdaptadorSupabase(cliente, 'a')
  const [incidente] = await adaptador.listar()
  assert.deepEqual(incidente, { id: 'i', motivo: inicial.description, evidencia: 'i/capture',
    creadoEn: inicial.created_at, atendidoEn: null, estado: 'PENDING', resultado: '' })
  const captura = await adaptador.descargarEvidencia(incidente.evidencia, new AbortController().signal)
  assert.equal(await captura.text(), 'captura')
})

test('resuelve y vuelve a consultar el resultado persistido desde otro adaptador', async () => {
  const { cliente } = clienteComite()
  const adaptador = crearAdaptadorSupabase(cliente, 'a')
  const resuelto = await adaptador.atender('i', { resultado: 'Revisado' })
  assert.equal(resuelto.estado, 'ATTENDED')
  assert.equal(resuelto.atendidoEn, estado.resolved_at)
  assert.deepEqual(await crearAdaptadorSupabase(cliente, 'a').leer('i'), resuelto)
})

test('una resolución concurrente devuelve la decisión ya registrada por el comité', async () => {
  const { cliente } = clienteComite({ conflicto: true })
  const adaptador = crearAdaptadorSupabase(cliente, 'a')
  await assert.rejects(adaptador.atender('i', { resultado: 'Revisado' }), (error) =>
    error.codigo === 'YA_ATENDIDO' && error.incidente.resultado === 'Revisado')
})

test('una relectura sin fila no confirma una resolución', async () => {
  const { cliente } = clienteComite({ desaparece: true })
  const adaptador = crearAdaptadorSupabase(cliente, 'a')
  await assert.rejects(adaptador.atender('i', { resultado: 'Revisado' }), { codigo: 'NO_ENCONTRADO' })
})

test('un cambio de cuenta detiene la consulta, la resolución y la descarga', async () => {
  const { cliente, llamadas } = clienteComite()
  const adaptador = crearAdaptadorSupabase(cliente, 'otra-cuenta')
  await assert.rejects(adaptador.listar(), { codigo: 'SIN_PERMISO' })
  await assert.rejects(adaptador.atender('i', { resultado: 'Revisado' }), { codigo: 'SIN_PERMISO' })
  await assert.rejects(adaptador.descargarEvidencia('i/capture'), { codigo: 'SIN_PERMISO' })
  assert.deepEqual(llamadas, [])
})

test('el detalle carga únicamente el mensaje reportado y su remitente por id de incidente', async () => {
  const { cliente, llamadas } = clienteComite()
  const adaptador = crearAdaptadorSupabase(cliente, 'a')
  const detalle = await adaptador.leer('i')
  assert.deepEqual(detalle.contexto, {
    tituloAviso: 'Billetera', mensaje: 'Mensaje seleccionado', remitenteId: 'remitente',
  })
  assert.deepEqual(llamadas, [['findit_committee_incidents', undefined], ['findit_incident_context', { p_incident: 'i' }]])
})


for (const [tipo, falloRpc] of [
  ['error devuelto', { error: { message: 'Failed to fetch' }, status: 0 }],
  ['excepción de red', new TypeError('Failed to fetch')],
]) {
  test(`recupera una resolución confirmada después de ${tipo} sin reenviarla`, async () => {
    const { cliente, llamadas } = clienteComite({ falloRpc })
    const adaptador = crearAdaptadorSupabase(cliente, 'a')
    const actual = await adaptador.atender('i', { resultado: 'Revisado' })
    assert.equal(actual.estado, 'ATTENDED')
    assert.equal(actual.resultado, 'Revisado')
    assert.equal(llamadas.filter(([rpc]) => rpc === 'findit_resolve_incident').length, 1)
  })
}

test('tras una respuesta perdida muestra la decisión registrada por otra persona', async () => {
  const decision = { ...estado, resolution: 'Otra decisión' }
  const { cliente } = clienteComite({ falloRpc: new Error('sin conexión'), decision })
  await assert.rejects(crearAdaptadorSupabase(cliente, 'a').atender('i', { resultado: 'Revisado' }),
    error => error.codigo === 'YA_ATENDIDO' && error.incidente.resultado === 'Otra decisión')
})

test('si falla la lectura posterior informa que el estado se desconoce', async () => {
  const { cliente } = clienteComite({ falloLectura: new Error('sin conexión') })
  await assert.rejects(crearAdaptadorSupabase(cliente, 'a').atender('i', { resultado: 'Revisado' }),
    { codigo: 'ESTADO_DESCONOCIDO' })
})

test('una lectura que confirma que sigue pendiente permite corregir el resultado', async () => {
  const { cliente } = clienteComite({ falloRpc: new Error('sin conexión'), decision: inicial })
  await assert.rejects(crearAdaptadorSupabase(cliente, 'a').atender('i', { resultado: 'Revisado' }),
    { codigo: 'ERROR_GUARDADO' })
})

test('la captura pendiente y la denegación conservan su causa sin atribuir éxito', async () => {
  for (const [code, codigo] of [['55P03', 'CAPTURA_PENDIENTE'], ['42501', 'SIN_PERMISO']]) {
    const { cliente, llamadas } = clienteComite({ falloRpc: { error: { code } } })
    await assert.rejects(crearAdaptadorSupabase(cliente, 'a').atender('i', { resultado: 'Revisado' }), { codigo })
    assert.deepEqual(llamadas.map(([rpc]) => rpc), ['findit_resolve_incident'])
  }
})
