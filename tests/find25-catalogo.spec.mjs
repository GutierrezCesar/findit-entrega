import { expect, test } from '@playwright/test'

const rpc = '**/rest/v1/rpc/findit_catalog*'
const esCatalogo = response => new URL(response.url()).pathname === '/rest/v1/rpc/findit_catalog'

test('un estudiante lee el catálogo real y se recupera de una interrupción de red', async ({ page }) => {
  const email = process.env.FINDIT_TEST_EMAIL_A
  const password = process.env.FINDIT_TEST_PASSWORD_A
  if (!email || !password) throw new Error('Configura una cuenta de prueba según el README.')

  await page.goto('/')
  await page.getByLabel('Correo institucional').fill(email)
  await page.getByLabel('Contraseña').fill(password)
  const lectura = page.waitForResponse(esCatalogo)
  await page.getByRole('button', { name: 'Iniciar sesión' }).click()
  const response = await lectura
  expect(response.status()).toBe(200)
  const filas = await response.json()
  expect(Array.isArray(filas)).toBe(true)
  await expect(page.getByRole('heading', { name: 'Home', exact: true })).toBeVisible()
  await expect(page.locator('main article')).toHaveCount(filas.length)
  if (filas.length) {
    const titulos = await page.locator('main article h3').allTextContents()
    expect(filas.every(fila => titulos.includes(fila.title))).toBe(true)
    const encontrado = filas.find(fila => fila.report_type === 'FOUND')
    if (encontrado) {
      await page.getByLabel('Tipo de aviso').selectOption('encontrado')
      await expect(page.locator('main article')).toHaveCount(filas.filter(fila => fila.report_type === 'FOUND').length)
    }
  } else {
    await expect(page.getByText('Todavía no hay avisos publicados.')).toBeVisible()
  }
  await page.route(rpc, route => route.abort('internetdisconnected'))
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await expect(page.getByRole('alert')).toHaveText('No se pudo cargar el catálogo.', { timeout: 30_000 })
  await page.unroute(rpc)
  const reintento = page.waitForResponse(esCatalogo)
  await page.getByRole('button', { name: 'Reintentar carga' }).click()
  expect((await reintento).status()).toBe(200)
  await expect(page.getByRole('alert')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Home', exact: true })).toBeVisible()
})
