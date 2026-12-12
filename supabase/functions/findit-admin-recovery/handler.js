const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

export function crearManejadorRecuperacion({ origen, verificarUsuario, consultarEstudiante, obtenerCorreo, enviarCorreo }) {
  return async (request) => {
    const headers = { 'Cache-Control': 'no-store', Vary: 'Origin' }
    const origenSolicitud = request.headers.get('Origin')
    if (origenSolicitud === origen) {
      headers['Access-Control-Allow-Origin'] = origen
      headers['Access-Control-Allow-Headers'] = 'authorization, apikey, content-type, x-client-info'
      headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS'
    }
    const responder = (status, codigo) => Response.json({ codigo }, { status, headers })

    if (origenSolicitud && origenSolicitud !== origen) return responder(403, 'SIN_PERMISO')
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers })
    if (request.method !== 'POST') return responder(405, 'METODO_INVALIDO')
    const token = /^Bearer ([^\s]+)$/i.exec(request.headers.get('Authorization') ?? '')?.[1]
    if (!token) return responder(401, 'SIN_SESION')

    try {
      if (!await verificarUsuario(token)) return responder(401, 'SIN_SESION')
      const datos = await request.json().catch(() => null)
      if (typeof datos?.id !== 'string' || !uuid.test(datos.id)) return responder(400, 'ID_INVALIDO')

      // La RPC usa el JWT del solicitante y verifica ADMIN, ACTIVE y el tipo del destinatario.
      const { data, error, status } = await consultarEstudiante(token, datos.id)
      if (status === 401) return responder(401, 'SIN_SESION')
      if (error?.code === '42501') return responder(403, 'SIN_PERMISO')
      if (error) throw error
      if (!data.length) return responder(404, 'PERFIL_NO_ENCONTRADO')

      const correo = await obtenerCorreo(data[0].id)
      if (!correo) return responder(404, 'PERFIL_NO_ENCONTRADO')
      await enviarCorreo(correo)
      return responder(202, 'SOLICITADA')
    } catch (error) {
      if (error?.status === 429 || error?.code === 'over_email_send_rate_limit' || error?.code === 'over_request_rate_limit') {
        return responder(429, 'LIMITE_RECUPERACION')
      }
      return responder(503, 'ERROR_RECUPERACION')
    }
  }
}
