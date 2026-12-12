import { randomUUID } from 'node:crypto';
import { test, expect } from '@playwright/test';

async function entrar(page, cuenta) {
  await page.goto('/#/login?role=student');
  await page.getByLabel('Correo electrónico').fill(process.env['FINDIT_TEST_EMAIL_' + cuenta]);
  await page.getByLabel('Contraseña', { exact: true }).fill(process.env['FINDIT_TEST_PASSWORD_' + cuenta]);
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await expect(page).toHaveURL(/#\/home/);
}

async function publicar(page, nombre, tipo) {
  await page.goto('/#/new');
  await page.getByLabel('Tipo de publicación').selectOption({ label: tipo });
  await page.getByLabel('Nombre del objeto').fill(nombre);
  await page.getByLabel('Fecha', { exact: true }).fill(new Date().toISOString().slice(0, 10));
  await page.getByLabel('Descripción del objeto y del lugar').fill('Prueba en biblioteca');
  await page.getByRole('button', { name: 'Publicar ahora' }).click();
  await expect(page).toHaveURL(/#\/published/);
}

function tarjetaDe(page, nombre) {
  return page.locator('.report-card').filter({ hasText: nombre });
}

test('entrega en escritorio y recepción en móvil con sesiones locales', async ({ browser, baseURL }, info) => {
  const a = await browser.newPage({ baseURL, viewport: { width: 1366, height: 768 } });
  const b = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    const nombre = 'Cuaderno' + randomUUID().slice(0, 10);
    await Promise.all([entrar(a, 'A'), entrar(b, 'B')]);
    await publicar(a, nombre, 'Encontré un objeto');
    await publicar(b, nombre, 'Perdí un objeto');
    await b.getByRole('button', { name: /Abrir chat/i }).click();
    await b.getByLabel('Mensaje', { exact: true }).fill('Detalle ficticio para reconocerlo');
    await b.getByRole('button', { name: 'Enviar mensaje' }).click();
    await expect(b.getByText('Detalle ficticio para reconocerlo')).toBeVisible();
    await a.goto('/#/chats');
    await a.getByRole('link', { name: new RegExp(nombre + '.*Abrir conversación', 'i') }).click();
    const panel = page => page.getByRole('region', { name: 'Devolución' });
    await expect(panel(a)).toContainText('Sin confirmaciones');
    await panel(a).screenshot({ path: info.outputPath('01-inicial.png') });
    await panel(a).getByRole('button', { name: 'Marcar entregado' }).click();
    await expect(panel(a)).toContainText('Entrega confirmada');
    await expect(panel(b)).toContainText('Entrega confirmada', { timeout: 10000 });
    // FIND-36: con una sola confirmación el aviso propio sigue Publicado.
    const hashA = new URL(a.url()).hash;
    await a.evaluate(() => { window.location.hash = '#/my-publications'; });
    await a.reload();
    await expect(tarjetaDe(a, nombre).locator('.report-status')).toHaveText('Estado: Publicado');
    await a.evaluate(hash => { window.location.hash = hash; }, hashA);
    await b.reload();
    await expect(panel(b)).toContainText('Entrega confirmada');
    await panel(b).screenshot({ path: info.outputPath('02-pendiente.png') });
    await panel(b).getByRole('button', { name: 'Marcar recibido' }).click();
    await expect(panel(a)).toContainText('Recuperado', { timeout: 10000 });
    // FIND-36: con ambas confirmaciones el aviso de la conversación pasa a Recuperado.
    await a.evaluate(() => { window.location.hash = '#/my-publications'; });
    await a.reload();
    await expect(tarjetaDe(a, nombre).locator('.report-status')).toHaveText('Estado: Recuperado');
    await b.reload();
    await expect(panel(b)).toContainText('Recuperado');
    await panel(b).screenshot({ path: info.outputPath('03-recuperado.png') });
  } finally {
    await Promise.all([a.close(), b.close()]);
  }
});
