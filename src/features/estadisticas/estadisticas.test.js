import assert from 'node:assert/strict'
import test from 'node:test'
import { crearAdaptadorFicticio, crearAvisosFicticios } from './adaptador-ficticio.js'
import { consultarEstadisticas, ErrorEstadisticas } from './estadisticas.js'

const admin = { rol: 'ADMIN', estado: 'ACTIVE' }
const enero = { mes: 1, anio: 2027 }
const totales = (mes) => [mes.perdidos, mes.encontrados, mes.recuperados]
const consultar = (avisos, periodo = enero) => consultarEstadisticas(crearAdaptadorFicticio({ avisos }), admin, periodo)

test('reproduce los totales de FIND-21 y compara enero con diciembre del año anterior', async () => {
  const { actual, anterior } = await consultar()
  assert.deepEqual(actual, {
    mes: 1, anio: 2027, estado: 'con_datos', perdidos: 2, encontrados: 2, recuperados: 1,
  })
  assert.deepEqual(anterior, {
    mes: 12, anio: 2026, estado: 'con_datos', perdidos: 1, encontrados: 1, recuperados: 1,
  })
})

test('la primera confirmación no cuenta y la segunda suma una recuperación sin cambiar el tipo', async () => {
  const avisos = crearAvisosFicticios()
  const aviso = avisos.find(({ id }) => id === 'E1')
  const adaptador = crearAdaptadorFicticio({ avisos })

  // FIND-22 todavía deja recovered_at en NULL después de la primera confirmación.
  aviso.recovered_at = null
  const trasPrimera = await consultarEstadisticas(adaptador, admin, enero)
  assert.deepEqual(totales(trasPrimera.actual), [2, 2, 1])

  aviso.recovered_at = '2027-01-15T11:00:00-05:00'
  const trasSegunda = await consultarEstadisticas(adaptador, admin, enero)
  assert.deepEqual(totales(trasSegunda.actual), [2, 2, 2])
  assert.deepEqual(trasSegunda.anterior, trasPrimera.anterior)
})

test('asigna publicaciones y recuperaciones al mes local en ambos límites', async () => {
  const eventos = [
    '2027-01-01T04:59:59.999Z',
    '2027-01-01T05:00:00.000Z',
    '2027-02-01T04:59:59.999Z',
    '2027-02-01T05:00:00.000Z',
  ]
  const avisos = eventos.map((fecha) => ({
    report_type: 'LOST', created_at: fecha, recovered_at: null,
  }))
  avisos.push(...eventos.map((fecha) => ({
    report_type: 'FOUND', created_at: '2026-11-01T12:00:00-05:00', recovered_at: fecha,
  })))

  const { actual, anterior } = await consultar(avisos)
  assert.deepEqual(totales(actual), [2, 0, 2])
  assert.deepEqual(totales(anterior), [1, 0, 1])
  const febrero = await consultar(avisos, { mes: 2, anio: 2027 })
  assert.deepEqual(totales(febrero.actual), [1, 0, 1])
  assert.deepEqual(totales(febrero.anterior), [2, 0, 2])
})

test('un aviso publicado en diciembre y recuperado en enero cuenta en cada periodo por su evento', async () => {
  const { actual, anterior } = await consultar([{
    report_type: 'FOUND',
    created_at: '2026-12-30T12:00:00-05:00',
    recovered_at: '2027-01-02T12:00:00-05:00',
  }])
  assert.equal(actual.estado, 'con_datos')
  assert.deepEqual(totales(actual), [0, 0, 1])
  assert.deepEqual(totales(anterior), [0, 1, 0])
})

test('el mes vacío devuelve ceros y conserva los totales del mes de comparación', async () => {
  const { actual, anterior } = await consultar(undefined, { mes: 2, anio: 2027 })
  assert.equal(actual.estado, 'sin_datos')
  assert.deepEqual(totales(actual), [0, 0, 0])
  assert.deepEqual(totales(anterior), [2, 2, 1])
})

test('distingue un fallo del adaptador de una denegación de acceso', async () => {
  const fallo = new Error('Sin conexión')
  const rechazo = new ErrorEstadisticas('SIN_PERMISO', 'Acceso denegado por la fuente.')
  await assert.rejects(consultarEstadisticas({
    async consultarTotales() { throw fallo },
  }, admin, enero), { codigo: 'ERROR_CONSULTA', cause: fallo })
  await assert.rejects(consultarEstadisticas({
    async consultarTotales() { throw rechazo },
  }, admin, enero), { codigo: 'SIN_PERMISO' })
})

test('deniega el acceso estudiantil y los periodos inválidos antes de consultar datos', async () => {
  const adaptador = { consultarTotales: () => assert.fail('No debe consultar datos') }
  for (const actor of [{ rol: 'STUDENT', estado: 'ACTIVE' }, { rol: 'ADMIN', estado: 'SUSPENDED' }, null]) {
    await assert.rejects(consultarEstadisticas(adaptador, actor, enero), { codigo: 'SIN_PERMISO' })
  }
  for (const periodo of [{ mes: 13, anio: 2027 }, { mes: 1, anio: '2027' }, null]) {
    await assert.rejects(consultarEstadisticas(adaptador, admin, periodo), { codigo: 'PERIODO_INVALIDO' })
  }
})
