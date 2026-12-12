/**
 * Reglas de FIND-37. El actor viene de la sesión que aporta el consumidor.
 * El adaptador real debe autorizar cada operación en el servidor.
 */
export class ErrorGestionUsuarios extends Error {
  constructor(codigo, message, options) {
    super(message, options)
    this.name = 'ErrorGestionUsuarios'
    this.codigo = codigo
  }
}

function exigirComite(actor) {
  if (actor?.rol !== 'ADMIN' || actor.estado !== 'ACTIVE') {
    throw new ErrorGestionUsuarios('SIN_PERMISO', 'Esta operación requiere una cuenta activa del comité.')
  }
}

export function crearGestionUsuarios(adaptador, actor) {
  const suspensionesEnCurso = new Set()

  async function acceder(operacion, codigo, mensaje) {
    try {
      return await operacion()
    } catch (error) {
      if (error instanceof ErrorGestionUsuarios) throw error
      throw new ErrorGestionUsuarios(codigo, mensaje, { cause: error })
    }
  }

  async function consultarPerfil(id) {
    const perfil = await acceder(
      () => adaptador.leerPerfil(id), 'ERROR_LECTURA', 'No se pudo consultar el perfil.',
    )
    if (!perfil) throw new ErrorGestionUsuarios('PERFIL_NO_ENCONTRADO', 'El perfil no está disponible.')
    return perfil
  }

  async function consultarIncidente(idPerfil, idIncidente) {
    const incidente = await acceder(
      () => adaptador.leerIncidente(idIncidente, idPerfil), 'ERROR_LECTURA', 'No se pudo consultar el incidente.',
    )
    if (!incidente || incidente.idPerfil !== idPerfil) {
      throw new ErrorGestionUsuarios('INCIDENTE_NO_ENCONTRADO', 'El perfil no tiene ese incidente asociado.')
    }
    return incidente
  }

  return {
    async buscarPerfiles(consulta = '') {
      exigirComite(actor)
      return acceder(
        () => adaptador.buscarPorNombre(consulta.trim()), 'ERROR_LECTURA', 'No se pudo consultar el registro.',
      )
    },

    async consultarIncidente(idPerfil, idIncidente) {
      exigirComite(actor)
      return consultarIncidente(idPerfil, idIncidente)
    },

    async consultarFicha(idPerfil) {
      exigirComite(actor)
      const perfil = await consultarPerfil(idPerfil)
      const incidente = await acceder(
        () => adaptador.leerIncidenteDePerfil(idPerfil), 'ERROR_LECTURA', 'No se pudo consultar el incidente.',
      )
      return { perfil, incidente }
    },

    async suspender({ idPerfil, idIncidente, confirmada }) {
      exigirComite(actor)
      if (confirmada !== true) return { cancelada: true }
      if (suspensionesEnCurso.has(idPerfil)) {
        throw new ErrorGestionUsuarios('EN_CURSO', 'La suspensión ya se está procesando.')
      }

      suspensionesEnCurso.add(idPerfil)
      try {
        const perfil = await consultarPerfil(idPerfil)
        await consultarIncidente(idPerfil, idIncidente)
        if (perfil.estado === 'SUSPENDED') return { cancelada: false, perfil }

        const perfilSuspendido = await acceder(
          () => adaptador.suspenderPorIncidente(idIncidente, idPerfil), 'ERROR_GUARDADO', 'No se pudo guardar la suspensión.',
        )
        return { cancelada: false, perfil: perfilSuspendido }
      } finally {
        suspensionesEnCurso.delete(idPerfil)
      }
    },

    async solicitarRecuperacion(idPerfil) {
      exigirComite(actor)
      await consultarPerfil(idPerfil)
      // Solicitar el correo en Auth es independiente del estado del perfil.
      await acceder(
        () => adaptador.solicitarRecuperacion(idPerfil), 'ERROR_RECUPERACION', 'No se pudo solicitar la recuperación.',
      )
      return { solicitada: true }
    },
  }
}
