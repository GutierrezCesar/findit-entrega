const perfilesDeEjemplo = [
  { id: 'estudiante-a', nombre: 'Alma Ejemplo', estado: 'ACTIVE' },
  { id: 'estudiante-b', nombre: 'Leo Ejemplo', estado: 'SUSPENDED' },
]

const incidentesDeEjemplo = [
  { id: 'incidente-a', idPerfil: 'estudiante-a', descripcion: 'Mensaje ficticio reportado al comité.' },
]

const normalizar = (texto) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('es')

/** Datos en memoria por instancia. Las lecturas posteriores usan el mismo registro. */
export function crearAdaptadorFicticio({
  perfiles = perfilesDeEjemplo,
  incidentes = incidentesDeEjemplo,
  almacenamiento,
} = {}) {
  const registro = new Map(perfiles.map(({ id, nombre, estado }) => [id, { id, nombre, estado }]))
  const casos = new Map(incidentes.map(({ id, idPerfil, descripcion }) => [id, { id, idPerfil, descripcion }]))
  const clave = 'findit-demo-suspensiones'
  let suspendidos = []
  try {
    const guardados = JSON.parse(almacenamiento?.getItem(clave) ?? '[]')
    if (Array.isArray(guardados)) suspendidos = guardados
  } catch {
    // Un almacenamiento inaccesible o inválido no impide consultar los ejemplos.
  }
  for (const id of suspendidos) {
    const perfil = registro.get(id)
    if (perfil) perfil.estado = 'SUSPENDED'
  }

  return {
    async buscarPorNombre(consulta) {
      const termino = normalizar(consulta)
      return Array.from(registro.values())
        .filter(({ nombre }) => normalizar(nombre).includes(termino))
        .map((perfil) => ({ ...perfil }))
    },

    async leerPerfil(id) {
      const perfil = registro.get(id)
      return perfil ? { ...perfil } : null
    },

    async leerIncidente(id) {
      const incidente = casos.get(id)
      return incidente ? { ...incidente } : null
    },

    async leerIncidenteDePerfil(idPerfil) {
      const incidente = Array.from(casos.values()).find((caso) => caso.idPerfil === idPerfil)
      return incidente ? { ...incidente } : null
    },

    async suspenderPorIncidente(idIncidente) {
      const perfil = registro.get(casos.get(idIncidente)?.idPerfil)
      if (!perfil) throw new Error('El incidente ya no está asociado a un perfil.')

      const actualizado = { ...perfil, estado: 'SUSPENDED' }
      const siguiente = [...new Set([...suspendidos, perfil.id])]
      almacenamiento?.setItem(clave, JSON.stringify(siguiente))
      suspendidos = siguiente
      registro.set(perfil.id, actualizado)
      return { ...actualizado }
    },

    async solicitarRecuperacion(id) {
      if (!registro.has(id)) throw new Error('El perfil ya no está disponible.')
      // Simula la aceptación de la solicitud en Auth sin enviar correo ni escribir el perfil.
    },
  }
}
