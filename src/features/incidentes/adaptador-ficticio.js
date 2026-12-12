const CLAVE = 'findit.find31.incidentes.v1'

const semilla = [
  {
    id: 'incidente-demo-1',
    avisoId: 'FI-014',
    conversacionId: 'chat-FI-014',
    autorId: 'estudiante-demo',
    autorNombre: 'Bruno Salazar',
    destinatarioNombre: 'Ana Mendoza',
    avisoTitulo: 'Mochila azul',
    avisoTipo: 'Encontrado',
    motivo: 'La otra persona pidió datos personales que no corresponden a la entrega.',
    contexto: [
      { de: 'Bruno Salazar', texto: 'Hola, Ana. Creo que encontré tu objeto. ¿Sigues buscándolo?' },
      { de: 'Ana Mendoza', texto: 'Sí, pero primero pásame tu número y tu dirección.' },
    ],
    estado: 'PENDING',
    resultado: '',
    atendidoPor: '',
    creadoEn: '2026-12-08T10:00:00.000Z',
    atendidoEn: '',
  },
]

function cargar(storage) {
  try {
    const raw = storage.getItem(CLAVE)
    if (raw === null) return semilla.map((item) => ({ ...item }))
    const datos = JSON.parse(raw)
    if (!Array.isArray(datos)) throw Error()
    return datos
  } catch {
    throw Error('No se pudo leer la bandeja de incidentes.')
  }
}

function guardar(storage, datos) {
  try {
    storage.setItem(CLAVE, JSON.stringify(datos))
  } catch {
    throw Error('No se pudo guardar el incidente. Revisa el almacenamiento del navegador.')
  }
}

function ahora() {
  return new Date().toISOString()
}

function idNuevo() {
  return typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `inc-${Date.now()}`
}

export function crearAdaptadorFicticio({ almacenamiento = globalThis.localStorage } = {}) {
  return {
    async crear(datos) {
      const lista = cargar(almacenamiento)
      const incidente = {
        id: idNuevo(),
        ...datos,
        estado: 'PENDING',
        resultado: '',
        atendidoPor: '',
        creadoEn: ahora(),
        atendidoEn: '',
      }
      lista.unshift(incidente)
      guardar(almacenamiento, lista)
      return { ...incidente }
    },

    async listar() {
      return cargar(almacenamiento).map((item) => ({ ...item }))
    },

    async leer(id) {
      const incidente = cargar(almacenamiento).find((item) => item.id === id)
      return incidente ? { ...incidente } : null
    },

    async atender(id, { resultado, atendidoPor }) {
      const lista = cargar(almacenamiento)
      const indice = lista.findIndex((item) => item.id === id)
      if (indice < 0) return null
      if (lista[indice].estado === 'ATTENDED') return { ...lista[indice] }
      const actualizado = {
        ...lista[indice],
        estado: 'ATTENDED',
        resultado,
        atendidoPor,
        atendidoEn: ahora(),
      }
      lista[indice] = actualizado
      guardar(almacenamiento, lista)
      return { ...actualizado }
    },
  }
}
