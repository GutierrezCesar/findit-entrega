import { expect } from '@playwright/test'
import { Buffer } from 'node:buffer'

const estudiante = 'a0000000-0000-4000-8000-000000000001'
const comite = 'a0000000-0000-4000-8000-000000000003'
const incidente = 'f3700000-0000-4000-8000-000000000001'

const codificar = (objeto) => Buffer.from(JSON.stringify(objeto)).toString('base64url')
const jwt = `${codificar({ alg: 'HS256', typ: 'JWT' })}.${codificar({ sub: comite, exp: 4102444800, role: 'authenticated' })}.test`

export async function simularSupabase(page, { permitido = true, estadisticas } = {}) {
  const operaciones = []
  let estado = 'ACTIVE'
  const perfil = () => ({ id: estudiante, full_name: 'Alma Ejemplo', access_status: estado })
  await page.route('http://127.0.0.1:54329/**', async (route) => {
    const request = route.request()
    const path = new URL(request.url()).pathname.split('/').at(-1)
    const headers = {
      'access-control-allow-origin': '*',
      'access-control-allow-headers': '*',
      'access-control-allow-methods': 'GET, POST, OPTIONS',
    }
    const enviar = (json, status = 200) => route.fulfill({ status, headers, json })
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers })
    if (path === 'token') return enviar({
      access_token: jwt, refresh_token: 'refresh-ficticio', expires_in: 3600, token_type: 'bearer',
      user: { id: comite, email: 'comite@example.invalid', aud: 'authenticated', app_metadata: {}, user_metadata: {} },
    })
    expect(request.headers().authorization).toBe(`Bearer ${jwt}`)
    operaciones.push([path, request.postDataJSON()])
    if (path === 'logout') return route.fulfill({ status: 204, headers })
    if (!permitido) return enviar({ code: '42501', message: 'Denied' }, 403)
    if (path === 'findit_admin_search_students' || path === 'findit_admin_student_profile') return enviar([perfil()])
    if (path === 'findit_admin_student_incidents') return enviar([{ id: incidente, description: 'Incidente ficticio' }])
    if (path === 'findit_suspend_reported_student') {
      estado = 'SUSPENDED'
      return enviar(null)
    }
    if (path === 'findit_admin_monthly_statistics' && estadisticas) {
      const { data, status } = await estadisticas(request.postDataJSON())
      return enviar(data, status)
    }
    if (path === 'findit-admin-recovery') return enviar({ codigo: 'SOLICITADA' }, 202)
    throw new Error(`Operación inesperada: ${path}`)
  })
  return operaciones
}

export async function iniciarSesion(page) {
  await page.getByLabel('Correo institucional').fill('comite@example.invalid')
  await page.getByLabel('Contraseña').fill('solo-pruebas')
  await page.getByRole('button', { name: 'Iniciar sesión' }).click()
}
