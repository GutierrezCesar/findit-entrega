import { expect, test } from '@playwright/test'
import { iniciarSesion, simularSupabase } from '../usuarios/supabase-ficticio.mjs'

const ruta = '/#/admin/estadisticas'
const valores = (periodo, perdidos, encontrados, recuperados) => ({ periodo, perdidos, encontrados, recuperados })
const enero = [valores('actual', 2, 2, 1), valores('anterior', 1, 1, 1)]

async function seleccionar(page, mes, anio) {
  await page.getByLabel(/^Periodo:/).click()
  await page.getByRole('combobox', { name: 'Mes', exact: true }).selectOption(String(mes))
  await page.getByRole('spinbutton', { name: 'Año', exact: true }).fill(String(anio))
  await page.getByRole('button', { name: 'Aplicar periodo' }).click()
}

test('consulta el periodo, compara diciembre con enero y muestra solo publicaciones en la distribución', async ({ page }) => {
  const operaciones = await simularSupabase(page, {
    estadisticas: async ({ p_month }) => ({
      data: p_month === 2 ? [valores('actual', 0, 0, 0), valores('anterior', 2, 2, 1)] : enero,
    }),
  })
  await page.goto(ruta)
  await iniciarSesion(page)
  await seleccionar(page, 1, 2027)
  await expect(page.getByRole('img', { name: /^Recuperados, enero de 2027: 1$/i })).toBeVisible()
  await expect(page.getByRole('img', { name: /^Perdidos, diciembre de 2026: 1$/i })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Distribución de publicaciones' }).locator('dd')).toHaveText(['2', '2'])
  expect(operaciones).toContainEqual(['findit_admin_monthly_statistics', { p_month: 1, p_year: 2027 }])
  await seleccionar(page, 2, 2027)
  await expect(page.getByText('Sin datos para este periodo.')).toBeVisible()
  await expect(page.locator('.stats-metrics dd')).toHaveText(['0', '0', '0'])
  await expect(page.getByRole('img', { name: /^Encontrados, enero de 2027: 2$/i })).toBeVisible()
})

test('distingue carga y fallo de consulta y permite reintentar', async ({ page }) => {
  let resolver
  const espera = new Promise((resolve) => { resolver = resolve })
  let respuesta = { status: 422, data: { message: 'Fallo simulado' } }
  await simularSupabase(page, { estadisticas: async () => { await espera; return respuesta } })
  await page.goto(ruta)
  await iniciarSesion(page)
  await expect(page.getByText('Cargando estadísticas…')).toBeVisible()
  resolver()
  await expect(page.getByRole('alert')).toContainText('No se pudieron consultar las estadísticas')
  await expect(page.locator('.stats-metrics')).toHaveCount(0)
  respuesta = { data: enero }
  await page.getByRole('button', { name: 'Reintentar' }).click()
  await expect(page.locator('.stats-metrics dd')).toHaveText(['2', '2', '1'])
})

test('el servidor deniega la ruta directa y el panel no solicita totales', async ({ page }) => {
  const operaciones = await simularSupabase(page, { permitido: false })
  await page.goto(ruta)
  await expect(page.getByRole('heading', { name: 'Estadísticas del campus' })).toHaveCount(0)
  await iniciarSesion(page)
  await expect(page.getByRole('heading', { name: 'Acceso denegado' })).toBeVisible()
  expect(operaciones.some(([nombre]) => nombre === 'findit_admin_monthly_statistics')).toBe(false)
})

test('comparte navegación y adapta tarjetas y gráficos sin desbordar', async ({ page }, testInfo) => {
  await simularSupabase(page, { estadisticas: async () => ({ data: enero }) })
  await page.goto('/#/admin/usuarios')
  await iniciarSesion(page)
  await page.getByRole('link', { name: 'Estadísticas' }).click()
  await expect(page.getByRole('heading', { name: 'Estadísticas del campus' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Estadísticas' })).toHaveAttribute('aria-current', 'page')
  await expect(page.locator('.stats-metrics dd')).toHaveText(['2', '2', '1'])

  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    const firstCard = await page.locator('.stats-metric').first().boundingBox()
    const lastCard = await page.locator('.stats-metric').last().boundingBox()
    const comparison = await page.getByRole('region', { name: 'Comparación mensual' }).boundingBox()
    const distribution = await page.getByRole('region', { name: 'Distribución de publicaciones' }).boundingBox()
    expect(lastCard.y === firstCard.y).toBe(width >= 672)
    expect(distribution.y === comparison.y).toBe(width >= 1024)
    if (width < 896) {
      await page.getByRole('button', { name: 'Abrir menú administrativo' }).click()
      await expect(page.getByRole('dialog').getByRole('link', { name: 'Estadísticas' })).toHaveAttribute('aria-current', 'page')
      await page.keyboard.press('Escape')
    }
    if (width === 390 || width === 1440) {
      await page.screenshot({ path: testInfo.outputPath(`estadisticas-${width}.png`), fullPage: true })
    }
  }
  await page.getByRole('link', { name: 'Registro' }).click()
  await expect(page.getByRole('heading', { name: 'Registro de estudiantes' })).toBeVisible()
})
