export class ErrorIncidentes extends Error {
  constructor(codigo, message, options = {}) {
    super(message, options)
    this.name = 'ErrorIncidentes'
    this.codigo = codigo
    if (options.incidente) this.incidente = options.incidente
  }
}

function exigirComite(actor) {
  if (actor?.rol !== 'ADMIN' || actor.estado !== 'ACTIVE') {
    throw new ErrorIncidentes('SIN_PERMISO', 'Esta operación requiere una cuenta activa del comité.')
  }
}

function exigirEstudiante(actor) {
  if (actor?.rol !== 'STUDENT' || actor.estado !== 'ACTIVE') {
    throw new ErrorIncidentes('SIN_PERMISO', 'Debes iniciar sesión como estudiante para reportar un problema.')
  }
}

function texto(valor, codigo, mensaje) {
  const limpio = typeof valor === 'string' ? valor.trim() : ''
  if (!limpio) throw new ErrorIncidentes(codigo, mensaje)
  return limpio
}

export function crearGestionIncidentes(adaptador, actor) {
  async function acceder(operacion, codigo, mensaje) {
    try {
      return await operacion()
    } catch (error) {
      if (error instanceof ErrorIncidentes) throw error
      throw new ErrorIncidentes(codigo, mensaje, { cause: error })
    }
  }

  return {
    async reportar({ avisoId, conversacionId, autorId, autorNombre, destinatarioNombre, avisoTitulo, avisoTipo, motivo, contexto }) {
      exigirEstudiante(actor)
      if (actor.id !== autorId) {
        throw new ErrorIncidentes('SIN_PERMISO', 'No puedes reportar un problema por otra persona.')
      }
      const motivoLimpio = texto(motivo, 'MOTIVO_OBLIGATORIO', 'Describe el motivo antes de enviar el reporte.')
      const aviso = texto(avisoId, 'DATOS_INCOMPLETOS', 'El reporte debe estar vinculado a un aviso.')
      const conversacion = texto(conversacionId, 'DATOS_INCOMPLETOS', 'El reporte debe estar vinculado a una conversación.')
      return acceder(() => adaptador.crear({
        avisoId: aviso,
        conversacionId: conversacion,
        autorId,
        autorNombre: texto(autorNombre, 'DATOS_INCOMPLETOS', 'Falta el autor del reporte.'),
        destinatarioNombre: typeof destinatarioNombre === 'string' ? destinatarioNombre : '',
        avisoTitulo: typeof avisoTitulo === 'string' ? avisoTitulo : '',
        avisoTipo: typeof avisoTipo === 'string' ? avisoTipo : '',
        motivo: motivoLimpio,
        contexto: Array.isArray(contexto) ? contexto : [],
      }), 'ERROR_GUARDADO', 'No se pudo enviar el reporte. Intenta nuevamente.')
    },

    async reportarMensaje({ chatId, messageId, motivo, avisoId, autorId }) {
      exigirEstudiante(actor)
      if (actor.id !== autorId) {
        throw new ErrorIncidentes('SIN_PERMISO', 'No puedes reportar un problema por otra persona.')
      }
      return acceder(() => adaptador.crear({
        avisoId: texto(avisoId, 'DATOS_INCOMPLETOS', 'Falta el aviso.'),
        conversacionId: texto(chatId, 'DATOS_INCOMPLETOS', 'Falta el chat.'),
        mensajeId: texto(messageId, 'DATOS_INCOMPLETOS', 'Falta el mensaje.'),
        autorId,
        autorNombre: actor.nombre || 'Estudiante',
        destinatarioNombre: '',
        avisoTitulo: '',
        avisoTipo: '',
        motivo: texto(motivo, 'MOTIVO_OBLIGATORIO', 'Describe el motivo antes de enviar el reporte.'),
        contexto: [],
      }), 'ERROR_GUARDADO', 'No se pudo enviar el reporte. Intenta nuevamente.')
    },

    async listar() {
      exigirComite(actor)
      return acceder(() => adaptador.listar(), 'ERROR_LECTURA', 'No se pudo cargar la bandeja de incidentes.')
    },

    async consultar(id) {
      exigirComite(actor)
      const incidente = await acceder(() => adaptador.leer(id), 'ERROR_LECTURA', 'No se pudo consultar el incidente.')
      if (!incidente) throw new ErrorIncidentes('NO_ENCONTRADO', 'El incidente no está disponible.')
      return incidente
    },

    async atender({ id, resultado }) {
      exigirComite(actor)
      const resultadoLimpio = texto(resultado, 'RESULTADO_OBLIGATORIO', 'Registra el resultado antes de atender el incidente.')
      const actual = await acceder(() => adaptador.leer(id), 'ERROR_LECTURA', 'No se pudo consultar el incidente.')
      if (!actual) throw new ErrorIncidentes('NO_ENCONTRADO', 'El incidente no está disponible.')
      if (actual.estado === 'ATTENDED') {
        throw new ErrorIncidentes('YA_ATENDIDO', 'Este incidente ya fue atendido.', { incidente: actual })
      }
      return acceder(() => adaptador.atender(id, {
        resultado: resultadoLimpio,
        atendidoPor: actor.id ?? 'comite',
      }), 'ERROR_GUARDADO', 'No se pudo registrar el resultado.')
    },
  }
}
