import { createClient } from 'npm:@supabase/supabase-js@2.49.4'
import { crearManejadorRecuperacion } from './handler.js'

function entorno(nombre: string) {
  const valor = Deno.env.get(nombre)
  if (!valor) throw new Error(`Falta la variable ${nombre}`)
  return valor
}

const url = entorno('SUPABASE_URL')
const clavePublica = Deno.env.get('FINDIT_SUPABASE_PUBLISHABLE_KEY') || entorno('SUPABASE_ANON_KEY')
const opciones = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }
const redirectTo = new URL(entorno('FINDIT_RECOVERY_REDIRECT_URL'))
const origen = new URL(entorno('FINDIT_ADMIN_ORIGIN')).origin
const auth = createClient(url, clavePublica, opciones).auth

Deno.serve(crearManejadorRecuperacion({
  origen,
  async verificarUsuario(token: string) {
    const { data, error } = await auth.getUser(token)
    if (error && ![400, 401, 403].includes(error.status ?? 0)) throw error
    return Boolean(data.user && !error)
  },
  consultarEstudiante(token: string, id: string) {
    const cliente = createClient(url, clavePublica, {
      ...opciones, global: { headers: { Authorization: `Bearer ${token}` } },
    })
    return cliente.rpc('findit_admin_student_profile', { p_student: id })
  },
  async obtenerCorreo(id: string) {
    const admin = createClient(url, entorno('SUPABASE_SERVICE_ROLE_KEY'), opciones).auth.admin
    const { data, error } = await admin.getUserById(id)
    if (error?.status === 404) return null
    if (error) throw error
    return data.user?.email
  },
  async enviarCorreo(correo: string) {
    const { error } = await auth.resetPasswordForEmail(correo, { redirectTo: redirectTo.href })
    if (error) throw error
  },
}))
