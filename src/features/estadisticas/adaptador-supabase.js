import { ErrorEstadisticas } from './estadisticas.js'

function leerTotales(filas, periodo) {
  const fila = filas.find((resultado) => resultado.periodo === periodo)
  if (!fila) throw new Error('Faltan los totales de un periodo.')

  const { perdidos, encontrados, recuperados } = fila
  if (![perdidos, encontrados, recuperados].every((total) => Number.isSafeInteger(total) && total >= 0)) {
    throw new Error('Los totales recibidos no son válidos.')
  }
  return { perdidos, encontrados, recuperados }
}

export function crearAdaptadorSupabase(cliente) {
  return {
    async consultarTotales({ actual }) {
      const { data, error, status } = await cliente.rpc('findit_admin_monthly_statistics', {
        p_month: actual.mes, p_year: actual.anio,
      })
      if (error?.code === '42501' || status === 401 || status === 403) {
        throw new ErrorEstadisticas('SIN_PERMISO', 'Solo una cuenta administrativa activa puede consultar las estadísticas.')
      }
      if (error) throw error
      if (!Array.isArray(data) || data.length !== 2) throw new Error('La respuesta de estadísticas está incompleta.')
      return { actual: leerTotales(data, 'actual'), anterior: leerTotales(data, 'anterior') }
    },
  }
}
