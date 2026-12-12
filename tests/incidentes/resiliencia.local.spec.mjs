// Uses three active test accounts in disposable local Supabase (A, B and ADMIN).
import { randomUUID } from 'node:crypto'
import { expect, test } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'

const url = 'http://127.0.0.1:54321'
const evidencia = { name: 'evidencia.png', mimeType: 'image/png', buffer: Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aR2sAAAAASUVORK5CYII=', 'base64',
) }

function credenciales(rol) {
  return { email: process.env['FINDIT_TEST_EMAIL_' + rol], password: process.env['FINDIT_TEST_PASSWORD_' + rol] }
}

async function cliente(rol) {
  const client = createClient(url, process.env.FINDIT_TEST_PUBLIC_KEY, { auth: { persistSession: false, autoRefreshToken: false } })
  const { error } = await client.auth.signInWithPassword(credenciales(rol))
  if (error) throw error
  return client
}

async function rpc(client, name, params) {
  const { data, error } = await client.rpc('findit_' + name, params)
  if (error) throw error
  return data
}

async function preparar() {
  const [a, b, admin] = await Promise.all(['A', 'B', 'ADMIN'].map(cliente))
  const motivo = 'Prueba FIND-31 ' + randomUUID()
  const aviso = await rpc(a, 'publish', {
    p_type: 'LOST', p_title: 'Cuaderno', p_description: motivo, p_date: '2026-12-10',
  })
  const chat = await rpc(b, 'open_chat', { p_report: aviso })
  await rpc(b, 'send_message', { p_chat: chat, p_content: 'Mensaje para reportar' })
  const { data, error } = await a.from('messages').select('id').eq('conversation_id', chat).single()
  if (error) throw error
  const solicitud = { p_chat: chat, p_message: data.id, p_description: motivo }
  return { a, admin, chat, solicitud, motivo }
}

async function entrar(page, rol) {
  await page.goto('/#/login?role=' + (rol === 'ADMIN' ? 'admin' : 'student'))
  const datos = credenciales(rol)
  await page.getByLabel(/correo/i).fill(datos.email)
  await page.getByLabel('Contraseña', { exact: true }).fill(datos.password)
  await page.getByRole('button', { name: /iniciar sesión/i }).click()
  await expect(page.getByRole('heading', { name: rol === 'ADMIN' ? 'Registro de estudiantes' : 'Buscar objetos' })).toBeVisible()
}

async function describir(page, caso) {
  await entrar(page, 'A')
  await page.goto('/#/chat?id=' + caso.chat)
  await page.getByRole('button', { name: /reportar mensaje/i }).click()
  await page.getByLabel('Motivo del reporte').fill(caso.motivo)
}

test('tras perder la respuesta y recargar, los reintentos devuelven un único incidente', async ({ page }) => {
  const caso = await preparar()
  await describir(page, caso)
  let creado
  await page.route('**/rpc/findit_report_message', async ruta => {
    const respuesta = await ruta.fetch()
    expect(respuesta.ok()).toBeTruthy()
    creado = await respuesta.json()
    await ruta.abort('failed')
  }, { times: 1 })
  await page.getByRole('button', { name: 'Enviar reporte' }).click()
  await expect.poll(() => creado).toBeTruthy()
  await page.reload()
  await page.getByRole('button', { name: /reportar mensaje/i }).click()
  await expect(page.getByText(/ya .*reportado|ya .*enviado|reporte enviado|ya .*recibi[oó]/i).first()).toBeVisible()
  const ids = await Promise.all([1, 2].map(() => rpc(caso.a, 'report_message', caso.solicitud)))
  expect(ids).toEqual([creado, creado])
  const lista = await rpc(caso.admin, 'committee_incidents', {})
  expect(lista.filter(i => i.description === caso.motivo)).toHaveLength(1)
})

test('la resolución espera a que se complete una subida real de Storage', async ({ page }) => {
  const caso = await preparar()
  await describir(page, caso)
  let liberar
  const permiso = new Promise(resolve => { liberar = resolve })
  let subidaIniciada = false
  await page.route('**/storage/v1/object/incident-evidence/**', async ruta => {
    subidaIniciada = true
    await permiso
    await ruta.continue()
  }, { times: 1 })
  await page.getByLabel('Captura opcional').setInputFiles(evidencia)
  await page.getByRole('button', { name: 'Enviar reporte' }).click()
  try {
    await expect.poll(() => subidaIniciada).toBe(true)
    const fila = (await rpc(caso.admin, 'committee_incidents', {})).find(i => i.description === caso.motivo)
    const resolver = { p_incident: fila.id, p_resolution: 'Revisado' }
    const intento = await caso.admin.rpc('findit_resolve_incident', resolver)
    expect(intento.error?.code).toBe('55P03')
    expect((await rpc(caso.admin, 'committee_incidents', {})).find(i => i.id === fila.id).resolved_at).toBeNull()
    liberar()
    await expect(page.getByText(/enviado al comité con la captura/i)).toBeVisible()
    const descarga = await caso.admin.storage.from('incident-evidence').download(fila.evidence_path)
    expect(descarga.error).toBeNull()
    expect(descarga.data.size).toBe(evidencia.buffer.length)
    await rpc(caso.admin, 'resolve_incident', resolver)
  } finally { liberar() }
})

test('si se pierde la respuesta de resolución se consulta el estado sin repetir la escritura', async ({ page }) => {
  const caso = await preparar()
  const id = await rpc(caso.a, 'report_message', caso.solicitud)
  await entrar(page, 'ADMIN')
  await page.goto('/#/admin/incidentes?incidente=' + id)
  await page.getByLabel(/resultado de la revisión/i).fill('Resultado comprobado')
  let escrituras = 0
  await page.route('**/rpc/findit_resolve_incident', async ruta => {
    escrituras++
    const respuesta = await ruta.fetch()
    expect(respuesta.ok()).toBeTruthy()
    await ruta.abort('failed')
  })
  await page.getByRole('button', { name: 'Registrar resultado' }).click()
  await expect(page.locator('p').filter({ hasText: 'Resultado comprobado' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Registrar resultado' })).toHaveCount(0)
  expect(escrituras).toBe(1)
  expect((await rpc(caso.admin, 'committee_incidents', {})).find(i => i.id === id).resolution).toBe('Resultado comprobado')
})
