import { test, expect } from '@playwright/test';

async function llenar(page, nombre, tipo = 'Perdí un objeto') {
  await page.goto('/#/new');
  await page.getByLabel('Tipo de publicación').selectOption({ label: tipo });
  await page.getByLabel('Nombre del objeto').fill(nombre);
  await page.getByLabel('Fecha', { exact: true }).fill('2026-12-07');
  await page.getByLabel('Descripción del objeto y del lugar').fill('Al lado de la biblioteca.');
}

test('dos sugerencias abren conversaciones independientes y el aviso persiste', async ({ page }, testInfo) => {
  await llenar(page, 'Mochila de tela');
  await page.getByRole('button', { name: 'Publicar ahora' }).click();
  await expect(page.getByRole('button', { name: /Abrir chat con/ })).toHaveCount(2);
  await page.screenshot({ path: testInfo.outputPath('coincidencia.png') });
  for (const [autor, objeto] of [['Ana Mendoza', 'Mochila azul'], ['Luis Rojas', 'Mochila de tela']]) {
    await page.getByRole('button', { name: `Abrir chat con ${autor} sobre ${objeto}` }).click();
    const chat = page.getByRole('dialog', { name: `Chat con ${autor}` });
    await expect(chat).toContainText(objeto);
    await chat.getByRole('button', { name: 'Enviar mensaje' }).click();
    await expect(chat.getByRole('button', { name: 'Mensaje enviado' })).toBeDisabled();
    await chat.getByRole('button', { name: 'Cerrar chat' }).click();
  }
  await page.getByRole('link', { name: 'Ir a Home' }).click();
  await expect(page.locator('article').filter({ hasText: 'Al lado de la biblioteca.' })).toHaveCount(1);
  await page.goto('/#/my-publications');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Mochila de tela' })).toBeVisible();
});

test('hallazgo y caso vacío conservan ambos avisos', async ({ page }, testInfo) => {
  await llenar(page, 'Mochila azul', 'Encontré un objeto');
  await page.getByRole('button', { name: 'Publicar ahora' }).click();
  await expect(page.getByRole('heading', { name: 'Pérdidas parecidas' })).toBeVisible();
  await page.getByRole('button', { name: /Abrir chat con Valeria Díaz/ }).click();
  await expect(page.getByRole('dialog')).toContainText('Creo que encontré tu objeto');
  await page.getByRole('button', { name: 'Cerrar chat' }).click();
  await llenar(page, 'Estuche de tela');
  await page.getByRole('button', { name: 'Publicar ahora' }).click();
  await expect(page.getByText(/Todavía no hay coincidencias/)).toBeVisible();
  await expect(page.getByRole('button', { name: /Abrir chat con/ })).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath('vacio.png') });
  await page.getByRole('main').getByRole('link', { name: 'Mis publicaciones' }).click();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Estuche de tela' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Mochila azul' })).toBeVisible();
});

test('un fallo de escritura conserva los campos y permite reintentar', async ({ page }) => {
  await llenar(page, 'Calculadora');
  await page.evaluate(() => {
    const guardar = Storage.prototype.setItem;
    Storage.prototype.setItem = function (...args) {
      Storage.prototype.setItem = guardar;
      throw new DOMException(args[0], 'QuotaExceededError');
    };
  });
  await page.getByRole('button', { name: 'Publicar ahora' }).click();
  await expect(page.getByRole('alert')).toContainText('No se pudo guardar');
  await expect(page.getByLabel('Nombre del objeto')).toHaveValue('Calculadora');
  await page.getByRole('button', { name: 'Publicar ahora' }).click();
  await expect(page.getByText(/Todavía no hay coincidencias/)).toBeVisible();
});
