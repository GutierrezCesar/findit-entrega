import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { REPORTE_PRIVADO_DESCRIPCION, REPORTE_PRIVADO_TITULO } from '../supabase/tests/find36_reporte_privado.mjs';

async function ingresar(page, letra) {
  await page.goto('/#/login?role=student');
  await page.getByLabel('Correo electrónico').fill(process.env['FINDIT_TEST_EMAIL_' + letra]);
  await page.getByLabel('Contraseña', { exact: true }).fill(process.env['FINDIT_TEST_PASSWORD_' + letra]);
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await expect(page).toHaveURL(/#\/home/);
}

async function iniciarSesionYCapturarLecturas(page, letra) {
  const reportsPromise = page.waitForResponse(response =>
    response.request().method() === 'GET' && new URL(response.url()).pathname.endsWith('/rest/v1/reports'));
  const catalogPromise = page.waitForResponse(response =>
    new URL(response.url()).pathname.endsWith('/rest/v1/rpc/findit_catalog'));
  await ingresar(page, letra);
  const [reportsResponse, catalogResponse] = await Promise.all([reportsPromise, catalogPromise]);
  return {
    reports: await reportsResponse.json(),
    catalog: await catalogResponse.json(),
    reportsRequest: reportsResponse.request(),
  };
}

function subjectFromRequest(request) {
  const authorization = request.headers()['authorization'];
  const payload = authorization?.replace(/^Bearer\s+/i, '').split('.')[1];
  return payload ? JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')).sub : null;
}

function seleccionarReportePrivado(reports, catalog, subjectA) {
  const catalogIds = new Set(catalog.map(report => report.id));
  // catalog_visible is not selectable by student sessions; a PUBLISHED row absent from findit_catalog is the RLS-safe observable for a hidden report.
  const candidates = reports.filter(report =>
    report.user_id === subjectA && report.status === 'PUBLISHED' && !catalogIds.has(report.id)
  );
  // The fixture identity is owner + type + exact title + exact description.
  // This avoids passing against an unrelated leftover row.
  return candidates.find(report =>
    report.report_type === 'LOST' &&
    report.title === REPORTE_PRIVADO_TITULO &&
    report.public_description === REPORTE_PRIVADO_DESCRIPCION
  ) ?? null;
}

async function publicar(page, titulo, tipo, descripcion, fecha) {
  await page.goto('/#/new');
  const formulario = page.locator('form').filter({ has: page.getByLabel('Nombre del objeto') });
  const escrituras = [];
  const observar = request => {
    if (request.method() === 'POST' && new URL(request.url()).pathname.endsWith('/rpc/findit_publish')) escrituras.push(request);
  };
  page.on('request', observar);
  await page.getByRole('button', { name: 'Publicar ahora' }).click();
  await expect(page.getByLabel('Nombre del objeto')).toBeFocused();
  expect(escrituras).toHaveLength(0);
  await page.getByLabel('Tipo de publicación').selectOption({ label: tipo });
  await page.getByLabel('Nombre del objeto').fill(titulo);
  await page.getByLabel('Fecha', { exact: true }).fill(fecha);
  await page.getByLabel('Descripción del objeto y del lugar').fill(descripcion);
  // Dos envíos del mismo formulario antes del siguiente render reproducen el doble clic.
  await formulario.evaluate(form => { form.requestSubmit(); form.requestSubmit(); });
  await expect(page).toHaveURL(/#\/published/);
  page.off('request', observar);
  expect(escrituras).toHaveLength(1);

  const publicada = new URL(page.url()).hash;
  await page.evaluate(() => { window.location.hash = '#/my-publications'; });
  const tarjeta = page.locator('.report-card').filter({ hasText: titulo });
  await expect(tarjeta).toHaveCount(1);
  await expect(tarjeta.locator('.report-status')).toHaveText('Estado: Publicado');
  await expect(tarjeta.getByText(descripcion, { exact: true })).toBeVisible();
  await page.evaluate(hash => { window.location.hash = hash; }, publicada);
}

test('dos estudiantes publican desde web y móvil y conversan sobre la coincidencia', async ({ browser, baseURL }, info) => {
  const web = await browser.newContext({ baseURL, viewport: { width: 1366, height: 768 } });
  const movil = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    const [a, b] = await Promise.all([web.newPage(), movil.newPage()]);
    const objeto = 'Cuaderno' + randomUUID().slice(0, 8);
    const hallazgo = 'Hallazgo de prueba junto a la biblioteca.';
    const perdida = 'Pérdida de prueba al salir de la biblioteca.';
    // La fecha visible usa el formato de la app (día y mes), sin año.
    const fecha = new Date().toISOString().slice(0, 10);
    const fechaVisible = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'long' })
      .format(new Date(fecha + 'T00:00:00'));
    await Promise.all([ingresar(a, 'A'), ingresar(b, 'B')]);
    await publicar(a, objeto, 'Encontré un objeto', hallazgo, fecha);
    await expect(a.getByText(/no hay coincidencias/i)).toBeVisible();
    await a.screenshot({ path: info.outputPath('web-sin-coincidencias.png') });
    await publicar(b, objeto, 'Perdí un objeto', perdida, fecha);
    const contactar = b.getByRole('button', { name: /abrir chat/i });
    await expect(contactar).toHaveCount(1);
    await b.screenshot({ path: info.outputPath('movil-coincidencia.png') });
    await contactar.click();
    const pregunta = '¿Sigues teniendo el cuaderno?';
    const respuesta = 'Sí, puedo devolvértelo en la biblioteca.';
    await b.getByRole('textbox', { name: /mensaje/i }).fill(pregunta);
    await b.getByRole('button', { name: /enviar mensaje/i }).click();
    await expect(b.getByText(pregunta, { exact: true })).toBeVisible();
    await a.goto('/#/chats');
    await a.getByRole('link', { name: new RegExp(objeto + '.*Abrir conversación', 'i') }).click();
    await expect(a.getByText(pregunta, { exact: true })).toBeVisible();
    await a.getByRole('textbox', { name: /mensaje/i }).fill(respuesta);
    await a.getByRole('button', { name: /enviar mensaje/i }).click();
    await expect(a.getByText(respuesta, { exact: true })).toBeVisible();
    await a.screenshot({ path: info.outputPath('web-respuesta.png') });
    await expect(b.getByText(respuesta, { exact: true })).toBeVisible({ timeout: 15_000 });
    await b.screenshot({ path: info.outputPath('movil-chat.png') });
    for (const [page, propia, ajena, tipo] of [[a, hallazgo, perdida, 'ALGUIEN LO ENCONTRÓ'], [b, perdida, hallazgo, 'SU DUEÑO LO BUSCA']]) {
      await page.goto('/#/my-publications');
      await page.reload();
      const tarjeta = page.locator('.report-card').filter({ hasText: objeto });
      await expect(tarjeta).toHaveCount(1);
      await expect(tarjeta.locator('.report-kicker')).toHaveText(tipo);
      await expect(tarjeta.locator('.report-status')).toHaveText('Estado: Publicado');
      await expect(tarjeta.locator('.report-meta').first()).toHaveText(fechaVisible);
      await expect(page.getByText(propia, { exact: true }).first()).toBeVisible();
      await expect(page.getByText(ajena, { exact: true })).toHaveCount(0);
      await expect(tarjeta.getByRole('button')).toHaveCount(0);
      await expect(tarjeta.getByRole('link')).toHaveCount(1);
      const detalle = await tarjeta.getByRole('link', { name: 'Ver detalle' }).getAttribute('href');
      await page.goto(new URL(detalle, page.url()).toString());
      await expect(page.getByRole('heading', { name: objeto, exact: true })).toBeVisible();
      await expect(page.getByText('Estado: Publicado', { exact: true })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Volver a Mis publicaciones' })).toBeVisible();
      if (page === b) {
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      }
      await page.goto('/#/home');
      await expect(page.getByRole('heading', { name: objeto, exact: true })).toHaveCount(2);
    }
    await b.getByRole('button', { name: 'Salir' }).click();
    await expect(b.getByLabel('Correo electrónico')).toBeVisible();
    await b.goto('/#/my-publications');
    await expect(b.getByLabel('Correo electrónico')).toBeVisible();
    await ingresar(b, 'B');
    await b.goto('/#/my-publications');
    await expect(b.getByRole('heading', { name: objeto, exact: true })).toHaveCount(1);
  } finally {
    await Promise.all([web.close(), movil.close()]);
  }
});

test('RLS: B no puede consultar por API un reporte privado perteneciente a A', async ({ browser, baseURL }) => {
  const ctxA = await browser.newContext({ baseURL });
  const ctxB = await browser.newContext({ baseURL });
  try {
    const [pageA, pageB] = await Promise.all([ctxA.newPage(), ctxB.newPage()]);
    const a = await iniciarSesionYCapturarLecturas(pageA, 'A');
    const subjectA = subjectFromRequest(a.reportsRequest);
    expect(subjectA).toBeTruthy();
    expect(a.reports.every(report => report.user_id === subjectA)).toBe(true);
    const privateReport = seleccionarReportePrivado(a.reports, a.catalog, subjectA);
    if (!privateReport) throw new Error('Falta el aviso privado de prueba de A (PUBLISHED y ausente de findit_catalog). La preparación de FIND-36 lo crea; ejecuta `node supabase/tests/find36_reporte_privado.mjs` si lo borraste.');
    const headersA = await a.reportsRequest.allHeaders();
    const ownReport = new URL(a.reportsRequest.url());
    ownReport.search = new URLSearchParams({ select: 'id,user_id', id: `eq.${privateReport.id}` }).toString();
    const allowed = await pageA.request.get(ownReport.toString(), {
      headers: { apikey: headersA.apikey, authorization: headersA.authorization },
    });
    expect(allowed.status()).toBe(200);
    expect(await allowed.json()).toEqual([{ id: privateReport.id, user_id: subjectA }]);

    const b = await iniciarSesionYCapturarLecturas(pageB, 'B');
    const headersB = await b.reportsRequest.allHeaders();
    // FIND-36: el historial de B no incluye ningún aviso de A.
    expect(b.reports.every(report => report.user_id !== subjectA)).toBe(true);
    const history = new URL(b.reportsRequest.url());
    history.search = new URLSearchParams({ select: 'id,user_id', user_id: `eq.${subjectA}` }).toString();
    const deniedHistory = await pageB.request.get(history.toString(), {
      headers: { apikey: headersB.apikey, authorization: headersB.authorization },
    });
    expect(deniedHistory.status()).toBe(200);
    expect(await deniedHistory.json()).toEqual([]);

    const target = new URL(b.reportsRequest.url());
    target.search = new URLSearchParams({ select: 'id,user_id', id: `eq.${privateReport.id}` }).toString();
    const denied = await pageB.request.get(target.toString(), {
      headers: { apikey: headersB.apikey, authorization: headersB.authorization },
    });
    expect(denied.status()).toBe(200);
    expect(await denied.json()).toEqual([]);
  } finally {
    await Promise.all([ctxA.close(), ctxB.close()]);
  }
});

test('RLS: B no puede abrir por enlace directo un reporte privado de A', async ({ browser, baseURL }) => {
  const ctxA = await browser.newContext({ baseURL });
  const ctxB = await browser.newContext({ baseURL });
  try {
    const [pageA, pageB] = await Promise.all([ctxA.newPage(), ctxB.newPage()]);
    const a = await iniciarSesionYCapturarLecturas(pageA, 'A');
    const subjectA = subjectFromRequest(a.reportsRequest);
    expect(subjectA).toBeTruthy();
    const privateReport = seleccionarReportePrivado(a.reports, a.catalog, subjectA);
    if (!privateReport) throw new Error('Falta el aviso privado de prueba de A (PUBLISHED y ausente de findit_catalog). La preparación de FIND-36 lo crea; ejecuta `node supabase/tests/find36_reporte_privado.mjs` si lo borraste.');

    await iniciarSesionYCapturarLecturas(pageB, 'B');
    await pageB.goto('/#/detail?id=' + encodeURIComponent(privateReport.id));
    await expect(pageB.getByRole('heading', { name: 'Reporte no disponible' })).toBeVisible();
    await expect(pageB.getByText('No encontramos el reporte o no tienes permiso para verlo.')).toBeVisible();
  } finally {
    await Promise.all([ctxA.close(), ctxB.close()]);
  }
});

test('un envío pendiente se cancela si otra persona entra en el mismo navegador', async ({ page }) => {
  await ingresar(page, 'A');
  await page.goto('/#/new');
  await page.getByLabel('Nombre del objeto').fill('Borrador privado ' + randomUUID().slice(0, 8));
  await page.getByLabel('Fecha', { exact: true }).fill(new Date().toISOString().slice(0, 10));
  await page.getByLabel('Descripción del objeto y del lugar').fill('Borrador ficticio sin publicar.');
  let liberar;
  let detectar;
  const pausada = new Promise(resolve => { detectar = resolve; });
  const continuar = new Promise(resolve => { liberar = resolve; });
  let escrituras = 0;
  page.on('request', req => {
    if (req.method() === 'POST' && new URL(req.url()).pathname.endsWith('/rpc/findit_publish')) escrituras++;
  });
  await page.route('**/rest/v1/reports?**', async ruta => {
    const respuesta = await ruta.fetch();
    detectar();
    await continuar;
    await ruta.fulfill({ response: respuesta });
  }, { times: 1 });
  try {
    await page.getByRole('button', { name: 'Publicar ahora' }).click();
    await pausada;
    await page.getByRole('button', { name: 'Salir' }).click();
    await expect(page.getByLabel('Correo electrónico')).toBeVisible();
    // Cambiar de pantalla por hash preserva la petición pendiente de la cuenta A.
    await page.getByLabel('Correo electrónico').fill(process.env.FINDIT_TEST_EMAIL_B);
    await page.getByLabel('Contraseña', { exact: true }).fill(process.env.FINDIT_TEST_PASSWORD_B);
    await page.getByRole('button', { name: 'Iniciar sesión' }).click();
    await expect(page.getByRole('heading', { name: 'Buscar objetos', exact: true })).toBeVisible();
    const lectura = page.waitForResponse(response => new URL(response.url()).pathname.endsWith('/rest/v1/reports'));
    liberar();
    await lectura;
    await page.waitForLoadState('networkidle');
    expect(escrituras).toBe(0);
  } finally { liberar(); }
});
