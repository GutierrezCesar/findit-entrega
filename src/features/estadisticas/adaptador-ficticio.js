import { calcularTotales } from './estadisticas.js'

// Proyección del conjunto de FIND-21 en docs/database.md y supabase/seed.sql.
export function crearAvisosFicticios() {
  return [
    { id: 'D1', report_type: 'LOST', created_at: '2026-12-12T12:00:00-05:00', recovered_at: null, catalog_visible: true },
    { id: 'D2', report_type: 'FOUND', created_at: '2026-12-13T12:00:00-05:00', recovered_at: '2026-12-15T11:00:00-05:00', catalog_visible: true },
    { id: 'E1', report_type: 'LOST', created_at: '2027-01-04T12:00:00-05:00', recovered_at: null, catalog_visible: true },
    { id: 'E2', report_type: 'FOUND', created_at: '2027-01-05T12:00:00-05:00', recovered_at: null, catalog_visible: true },
    { id: 'E3', report_type: 'FOUND', created_at: '2027-01-06T12:00:00-05:00', recovered_at: '2027-01-10T11:00:00-05:00', catalog_visible: true },
    { id: 'E4', report_type: 'LOST', created_at: '2027-01-07T12:00:00-05:00', recovered_at: null, catalog_visible: false },
  ]
}

/**
 * FIND-21 usa America/Lima e incluye E4, un aviso restringido, en los agregados.
 * La zona del campus en producción y la inclusión de avisos restringidos o
 * retirados siguen pendientes de aprobación. Este adaptador solo fija el
 * alcance del ejemplo reproducible.
 */
export function crearAdaptadorFicticio({ avisos = crearAvisosFicticios() } = {}) {
  return {
    async consultarTotales(periodos) {
      return calcularTotales(avisos, periodos, 'America/Lima')
    },
  }
}
