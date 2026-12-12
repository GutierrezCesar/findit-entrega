import assert from 'node:assert/strict'
import test from 'node:test'
import { crearAdaptadorSupabase } from './adaptador-supabase.js'
import { consultarEstadisticas } from './estadisticas.js'

const admin = { rol: 'ADMIN', estado: 'ACTIVE' }
const enero = { mes: 1, anio: 2027 }

test('consulta una vez y entrega ambos meses por el contrato de estadísticas', async () => {
  const adaptador = crearAdaptadorSupabase({
    async rpc(nombre, argumentos) {
      assert.equal(nombre, 'findit_admin_monthly_statistics')
      assert.deepEqual(argumentos, { p_month: 1, p_year: 2027 })
      return { data: [
        { periodo: 'anterior', perdidos: 1, encontrados: 1, recuperados: 1 },
        { periodo: 'actual', perdidos: 2, encontrados: 2, recuperados: 1 },
      ] }
    },
  })
  assert.deepEqual(await consultarEstadisticas(adaptador, admin, enero), {
    actual: { mes: 1, anio: 2027, estado: 'con_datos', perdidos: 2, encontrados: 2, recuperados: 1 },
    anterior: { mes: 12, anio: 2026, estado: 'con_datos', perdidos: 1, encontrados: 1, recuperados: 1 },
  })
})

test('distingue totales cero, respuesta incompleta, denegación y fallo de red', async () => {
  let respuesta = { data: ['actual', 'anterior'].map((periodo) => ({
    periodo, perdidos: 0, encontrados: 0, recuperados: 0,
  })) }
  const adaptador = crearAdaptadorSupabase({ rpc: async () => respuesta })
  const consultar = () => consultarEstadisticas(adaptador, admin, enero)

  assert.equal((await consultar()).actual.estado, 'sin_datos')
  respuesta = { data: [] }
  await assert.rejects(consultar(), { codigo: 'ERROR_CONSULTA' })
  respuesta = { error: { code: '42501' } }
  await assert.rejects(consultar(), { codigo: 'SIN_PERMISO' })
  respuesta = { status: 401, error: { code: 'PGRST303' } }
  await assert.rejects(consultar(), { codigo: 'SIN_PERMISO' })
  respuesta = { error: new TypeError('Failed to fetch') }
  await assert.rejects(consultar(), { codigo: 'ERROR_CONSULTA' })
})
