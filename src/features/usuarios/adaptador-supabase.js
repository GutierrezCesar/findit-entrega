import { ErrorGestionUsuarios } from './usuarios.js'

const porPagina = 25
const perfil = ({ id, full_name, access_status }) => ({ id, nombre: full_name, estado: access_status })
const incidente = ({ id, description }, idPerfil) => ({ id, idPerfil, descripcion: description })

export function crearAdaptadorSupabase(cliente, idUsuario) {
  async function credencial() {
    const { data, error } = await cliente.auth.getSession()
    if (error) throw error
    if (data.session?.user.id !== idUsuario || !data.session?.access_token) {
      throw new ErrorGestionUsuarios('SIN_PERMISO', 'La sesión cambió. Vuelve a iniciar sesión.')
    }
    return `Bearer ${data.session.access_token}`
  }

  async function ejecutar(operacion) {
    const { data, error, status } = await operacion()
    const estado = status || error?.context?.status
    if (error?.code === '42501' || estado === 401 || estado === 403) {
      throw new ErrorGestionUsuarios('SIN_PERMISO', 'Esta operación requiere una cuenta activa del comité.')
    }
    if (error) throw error
    return data
  }

  function rpc(nombre, parametros) {
    return ejecutar(async () => {
      const authorization = idUsuario ? await credencial() : null
      const consulta = cliente.rpc(nombre, parametros)
      return authorization ? consulta.setHeader('Authorization', authorization) : consulta
    })
  }

  async function* paginas(nombre, parametros) {
    let offset = 0
    while (true) {
      const filas = await rpc(nombre, { ...parametros, p_limit: porPagina, p_offset: offset })
      yield filas
      if (filas.length < porPagina) return
      offset += filas.length
    }
  }

  async function leerPerfil(id) {
    const [fila] = await rpc('findit_admin_student_profile', { p_student: id })
    return fila ? perfil(fila) : null
  }

  return {
    async verificarAcceso() {
      await rpc('findit_admin_search_students', { p_query: '', p_limit: 1, p_offset: 0 })
    },
    async buscarPorNombre(consulta) {
      const perfiles = []
      for await (const filas of paginas('findit_admin_search_students', { p_query: consulta })) {
        perfiles.push(...filas.map(perfil))
      }
      return perfiles
    },
    leerPerfil,
    async leerIncidenteDePerfil(idPerfil) {
      const [fila] = await rpc('findit_admin_student_incidents', { p_student: idPerfil, p_limit: 1 })
      return fila ? incidente(fila, idPerfil) : null
    },
    async leerIncidente(id, idPerfil) {
      for await (const filas of paginas('findit_admin_student_incidents', { p_student: idPerfil })) {
        const fila = filas.find((caso) => caso.id === id)
        if (fila) return incidente(fila, idPerfil)
      }
      return null
    },
    async suspenderPorIncidente(id, idPerfil) {
      await rpc('findit_suspend_reported_student', { p_incident: id })
      return leerPerfil(idPerfil)
    },
    async solicitarRecuperacion(id) {
      await ejecutar(async () => {
        const headers = idUsuario ? { Authorization: await credencial() } : undefined
        const resultado = await cliente.functions.invoke('findit-admin-recovery', {
          body: { id }, ...(headers && { headers }),
        })
        if ((resultado.status || resultado.error?.context?.status) === 429) {
          throw new ErrorGestionUsuarios('LIMITE_RECUPERACION', 'Demasiadas solicitudes de recuperación. Inténtalo más tarde.')
        }
        return resultado
      })
    },
  }
}
