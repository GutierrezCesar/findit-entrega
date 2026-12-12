import { ErrorIncidentes } from './incidentes.js'

const pagina = 100
const bandeja = 'findit_committee_incidents'

function mapear(fila) {
  return {
    id: fila.id,
    motivo: fila.description,
    evidencia: fila.evidence_path,
    creadoEn: fila.created_at,
    atendidoEn: fila.resolved_at,
    estado: fila.resolved_at ? 'ATTENDED' : 'PENDING',
    resultado: fila.resolution ?? '',
  }
}

function comprobarPermiso(error, status) {
  if (error?.code === '42501' || [401, 403].includes(Number(status ?? error?.status ?? error?.statusCode))) {
    throw new ErrorIncidentes('SIN_PERMISO', 'Esta operación requiere una cuenta activa del comité.')
  }
}

function datos({ data, error, status }) {
  comprobarPermiso(error, status)
  if (error) throw error
  return data
}

export function crearAdaptadorSupabase(cliente, idUsuario) {
  async function credencial() {
    const { session } = datos(await cliente.auth.getSession())
    if (!session?.access_token || session.user.id !== idUsuario) {
      throw new ErrorIncidentes('SIN_PERMISO', 'La sesión cambió. Vuelve a iniciar sesión.')
    }
    return 'Bearer ' + session.access_token
  }

  async function leer(id) {
    const token = await credencial()
    const fila = datos(await cliente.rpc(bandeja).setHeader('Authorization', token).eq('id', id).maybeSingle())
    if (!fila) return null
    const contexto = datos(await cliente.rpc('findit_incident_context', { p_incident: id })
      .setHeader('Authorization', token).maybeSingle())
    return {
      ...mapear(fila),
      contexto: contexto ? {
        tituloAviso: contexto.report_title,
        mensaje: contexto.message_content,
        remitenteId: contexto.sender_id,
      } : null,
    }
  }

  return {
    leer,
    async listar() {
      const incidentes = []
      for (let offset = 0; ; offset += pagina) {
        const token = await credencial()
        const filas = datos(await cliente.rpc(bandeja).setHeader('Authorization', token)
          .order('created_at', { ascending: false }).order('id').range(offset, offset + pagina - 1))
        incidentes.push(...filas.map(mapear))
        if (filas.length < pagina) return incidentes
      }
    },
    async descargarEvidencia(ruta, signal) {
      const token = await credencial()
      const bucket = cliente.storage.from('incident-evidence').setHeader('Authorization', token)
      return datos(await bucket.download(ruta, {}, { signal, cache: 'no-store' }))
    },
    async atender(id, { resultado }) {
      const token = await credencial()
      let conflicto = false
      try {
        datos(await cliente.rpc('findit_resolve_incident', { p_incident: id, p_resolution: resultado })
          .setHeader('Authorization', token))
      } catch (error) {
        if (error instanceof ErrorIncidentes) throw error
        comprobarPermiso(error)
        if (error?.code === '55P03') {
          throw new ErrorIncidentes('CAPTURA_PENDIENTE', 'La captura todavía está pendiente. Vuelve a consultar el incidente antes de registrar el resultado.')
        }
        conflicto = error?.code === '55000'
      }

      let actual
      try {
        actual = await leer(id)
      } catch (error) {
        if (error instanceof ErrorIncidentes) throw error
        comprobarPermiso(error)
        throw new ErrorIncidentes('ESTADO_DESCONOCIDO', 'No se pudo verificar si se registró el resultado.', { cause: error })
      }
      if (!actual) throw new ErrorIncidentes('NO_ENCONTRADO', 'El incidente no está disponible.')
      if (actual.estado !== 'ATTENDED') {
        throw new ErrorIncidentes('ERROR_GUARDADO', 'El incidente sigue pendiente. Puedes volver a registrar el resultado.')
      }
      if (conflicto || actual.resultado !== resultado) {
        throw new ErrorIncidentes('YA_ATENDIDO', 'Este incidente ya fue atendido.', { incidente: actual })
      }
      return actual
    },
  }
}
