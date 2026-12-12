import { expect, test } from '@playwright/test'
import { Buffer } from 'node:buffer'
const id = 'a0000000-0000-4000-8000-000000000001'
const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url')
const jwt = `${encode({ alg: 'HS256' })}.${encode({ sub: id, exp: 4102444800 })}.test`
const user = { id, email: 'estudiante@example.invalid', aud: 'authenticated', app_metadata: {}, user_metadata: {} }
const session = { access_token: jwt, refresh_token: 'refresh-prueba', expires_in: 3600, token_type: 'bearer', user }
const callback = `/?recovery=1#access_token=${jwt}&refresh_token=refresh-prueba&type=recovery`
async function mock(page, { invalid = false, failUpdate = false, failLogout = false } = {}) {
  const writes = []
  await page.route('http://127.0.0.1:54329/**', async route => {
    const req = route.request(), path = new URL(req.url()).pathname
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS' }
    const send = (json, status = 200) => route.fulfill({ json, status, headers })
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers })
    if (path.endsWith('/user') && req.method() === 'GET') return invalid ? send({ message: 'expired', code: 'bad_jwt' }, 401) : send(user)
    if (path.endsWith('/token')) return send(session)
    if (path.endsWith('/user') && req.method() === 'PUT') {
      expect(req.headers().authorization).toBe(`Bearer ${jwt}`)
      writes.push(req.postDataJSON())
      if (failUpdate) { failUpdate = false; return send({ message: 'temporary failure' }, 503) }
      return send(user)
    }
    if (path.endsWith('/logout')) {
      writes.push('logout')
      if (failLogout) { failLogout = false; return send({ message: 'temporary logout failure' }, 503) }
      return route.fulfill({ status: 204, headers })
    }
    if (path.endsWith('/findit_current_profile')) return send({ access_status: 'SUSPENDED', role: 'STUDENT' })
    throw Error(`Petición inesperada: ${req.method()} ${path}`)
  })
  return writes
}

test('cambia contraseña, confirma, sale al login y conserva suspensión', async ({ page }) => {
  const writes = await mock(page)
  await page.goto(callback)
  await expect(page.getByRole('heading', { name: 'Restablecer contraseña' })).toBeVisible()
  await expect(page).toHaveURL(/\?recovery=1#\/restablecer$/)
  await page.getByLabel('Nueva contraseña', { exact: true }).fill('Nueva-segura-2026')
  await page.getByLabel('Confirmar nueva contraseña').fill('Otra-segura-2026')
  await page.getByRole('button', { name: 'Guardar contraseña' }).click()
  await expect(page.getByRole('alert')).toHaveText('Las contraseñas no coinciden.')
  expect(writes).toEqual([])
  await page.getByLabel('Confirmar nueva contraseña').fill('Nueva-segura-2026')
  await page.getByRole('button', { name: 'Guardar contraseña' }).dblclick()
  await expect(page.getByRole('heading', { name: 'Contraseña actualizada' })).toBeVisible()
  expect(writes.filter(item => typeof item === 'object')).toEqual([{ password: 'Nueva-segura-2026', code_challenge: null, code_challenge_method: null }])
  await page.getByRole('button', { name: 'Volver al inicio de sesión' }).click()
  await expect(page.getByRole('heading', { name: 'Ingreso de estudiantes' })).toBeVisible()
  expect(writes).toContain('logout')
  await page.getByLabel('Correo electrónico').fill(user.email)
  await page.getByLabel('Contraseña', { exact: true }).fill('Nueva-segura-2026')
  await page.getByRole('button', { name: 'Iniciar sesión', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Acceso restringido' })).toBeVisible()
  await expect(page.getByRole('alert')).toContainText('suspendida')
})

for (const [name, url, invalid] of [
  ['vencido', '/?recovery=1#error=access_denied&error_code=otp_expired&type=recovery', false],
  ['sin credenciales', '/?recovery=1#/restablecer', false],
  ['sesión inválida', callback, true],
]) test(`rechaza enlace ${name}`, async ({ page }) => {
  const writes = await mock(page, { invalid })
  await page.goto(url)
  await expect(page.getByRole('heading', { name: 'Enlace no disponible' })).toBeVisible()
  await expect(page.getByLabel('Nueva contraseña', { exact: true })).toHaveCount(0)
  expect(writes.filter(item => typeof item === 'object')).toEqual([])
  await page.getByRole('button', { name: 'Volver al inicio de sesión' }).click()
  await expect(page.getByRole('heading', { name: 'Ingreso de estudiantes' })).toBeVisible()
})

test('permite reintentar un fallo de servicio sin perder el formulario', async ({ page }) => {
  const writes = await mock(page, { failUpdate: true })
  await page.goto(callback)
  await page.getByLabel('Nueva contraseña', { exact: true }).fill('Nueva-segura-2026')
  await page.getByLabel('Confirmar nueva contraseña').fill('Nueva-segura-2026')
  await page.getByRole('button', { name: 'Guardar contraseña' }).click()
  await expect(page.getByRole('alert')).toContainText('No se pudo guardar')
  await page.getByRole('button', { name: 'Guardar contraseña' }).click()
  await expect(page.getByRole('heading', { name: 'Contraseña actualizada' })).toBeVisible()
  expect(writes.filter(item => typeof item === 'object')).toHaveLength(2)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.screenshot({ path: test.info().outputPath('recuperacion.png'), fullPage: true })
})

test('enlace inválido no modifica ni cierra una sesión ajena', async ({ page }) => {
  const writes = await mock(page)
  const prior = JSON.stringify({ ...session, expires_at: 4102444800 })
  await page.addInitScript(value => localStorage.setItem('sb-127-auth-token', value), prior)
  await page.goto('/?recovery=1#/restablecer')
  await expect(page.getByRole('heading', { name: 'Enlace no disponible' })).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('sb-127-auth-token'))).toBe(prior)
  expect(writes).toEqual([])
  await page.getByRole('button', { name: 'Volver al inicio de sesión' }).click()
  await expect(page.getByRole('heading', { name: 'Acceso restringido' })).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('sb-127-auth-token'))).toBe(prior)
  expect(writes).toEqual([])
})

test('el cambio de sesión en otra pestaña no sustituye al destinatario', async ({ page }) => {
  const writes = await mock(page)
  await page.goto(callback)
  await page.getByLabel('Nueva contraseña', { exact: true }).fill('Nueva-segura-2026')
  const prior = JSON.stringify({ ...session, access_token: 'sesion-de-otra-cuenta', expires_at: 4102444800 })
  await page.evaluate(value => {
    localStorage.setItem('sb-127-auth-token', value)
    window.dispatchEvent(new StorageEvent('storage', { key: 'sb-127-auth-token', newValue: value }))
  }, prior)
  await page.getByLabel('Confirmar nueva contraseña').fill('Nueva-segura-2026')
  await page.getByRole('button', { name: 'Guardar contraseña' }).click()
  await expect(page.getByRole('heading', { name: 'Contraseña actualizada' })).toBeVisible()
  expect(writes.filter(item => typeof item === 'object')).toHaveLength(1)
  expect(await page.evaluate(() => localStorage.getItem('sb-127-auth-token'))).toBe(prior)
  expect(await page.evaluate(() => localStorage.getItem('findit-password-recovery'))).toBeNull()
})

test('reintenta cierre remoto tras 503 antes de volver al ingreso', async ({ page }) => {
  const writes = await mock(page, { failLogout: true })
  await page.goto(callback)
  await page.getByLabel('Nueva contraseña', { exact: true }).fill('Nueva-segura-2026')
  await page.getByLabel('Confirmar nueva contraseña').fill('Nueva-segura-2026')
  await page.getByRole('button', { name: 'Guardar contraseña' }).click()
  await expect(page.getByRole('alert')).toContainText('se reintentará cerrar')
  expect(writes.filter(item => item === 'logout')).toHaveLength(1)
  await page.getByRole('button', { name: 'Volver al inicio de sesión' }).click()
  await expect(page.getByRole('heading', { name: 'Ingreso de estudiantes' })).toBeVisible()
  expect(writes.filter(item => item === 'logout')).toHaveLength(2)
})
