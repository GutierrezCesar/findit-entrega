import { expect, test } from '@playwright/test'
import { iniciarSesion, simularSupabase } from './supabase-ficticio.mjs'

const estudiante = 'a0000000-0000-4000-8000-000000000001'
const incidente = 'f3700000-0000-4000-8000-000000000001'
const registro = '/#/admin/usuarios'

test('la sesión ficticia antigua no abre el registro', async ({ page }) => {
  const operaciones = await simularSupabase(page)
  await page.addInitScript(() => sessionStorage.setItem('findit-demo-comite', 'active'))
  await page.goto(registro)
  await expect(page.getByRole('button', { name: 'Iniciar sesión' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Registro de estudiantes' })).toHaveCount(0)
  expect(operaciones).toEqual([])
})

test('una sesión que el servidor deniega no abre el registro', async ({ page }) => {
  const operaciones = await simularSupabase(page, { permitido: false })
  await page.goto('/#/login?role=admin')
  await iniciarSesion(page)
  await expect(page.getByRole('heading', { name: 'Acceso denegado' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Registro de estudiantes' })).toHaveCount(0)
  expect(operaciones.length).toBeGreaterThan(0)
  for (const operacion of operaciones) {
    expect(operacion).toEqual(['findit_admin_search_students', { p_query: '', p_limit: 1, p_offset: 0 }])
  }
})

test('el comité consulta, suspende, solicita recuperación y cierra la sesión', async ({ page }) => {
  const operaciones = await simularSupabase(page)
  await page.goto('/#/login?role=admin')
  await iniciarSesion(page)
  await expect(page.getByRole('heading', { name: 'Registro de estudiantes' })).toBeVisible()
  await page.reload()
  await page.getByRole('link', { name: 'Ver ficha de Alma Ejemplo' }).click()
  await page.getByRole('link', { name: 'Ver incidente' }).click()
  await page.getByRole('button', { name: 'Suspender cuenta' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Suspender cuenta' }).click()
  await expect(page.getByText('Cuenta suspendida. El registro ya refleja el cambio.')).toBeVisible()
  await page.goto(`${registro}?perfil=${estudiante}`)
  await page.getByRole('button', { name: 'Solicitar recuperación' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Solicitar recuperación' }).click()
  await expect(page.getByText('Solicitud de recuperación registrada. El estado de la cuenta se conserva.')).toBeVisible()
  expect(operaciones).toContainEqual(['findit_suspend_reported_student', { p_incident: incidente }])
  expect(operaciones).toContainEqual(['findit-admin-recovery', { id: estudiante }])
  await page.getByRole('link', { name: 'Cerrar sesión' }).click()
  await expect(page).toHaveURL(/#\/role$/)
  await page.goto(registro)
  await expect(page.getByRole('button', { name: 'Iniciar sesión' })).toBeVisible()
})
