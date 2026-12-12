import { expect, test } from '@playwright/test';

async function demo(page) {
  await page.route('**/src/features/reportes/servidor.mjs*', route => route.fulfill({
    contentType: 'text/javascript',
    body: 'export const clienteConfigurado = () => null; export const crearServicio = () => null;',
  }));
}

async function connected(page, { failLoad = false, failProfile = false, failCatalog = false, failMessages = false, emptyCatalog = false, emptyHistory = false, delayLoad = false, categoryFixture = false, ownInCatalog = false, searchFixture = false } = {}) {
  // Sustituye solo el transporte del navegador; no requiere cuentas ni red externa.
  await page.route('**/src/features/reportes/servidor.mjs*', route => route.fulfill({
    contentType: 'text/javascript',
    body: `
      window.pruebaLectura = { failLoad: ${failLoad}, failProfile: ${failProfile}, failCatalog: ${failCatalog}, failMessages: ${failMessages}, emptyCatalog: ${emptyCatalog}, emptyHistory: ${emptyHistory}, delayLoad: ${delayLoad}, ownInCatalog: ${ownInCatalog}, writes: 0 };
      const report = { id: 'aviso-ajeno', autor: 'Autora de prueba', titulo: 'Cuaderno de prueba', tipo: 'encontrado', descripcion: 'Biblioteca', fecha: '2026-12-08', visible: true, estado: 'publicado', esPropio: false, foto: null, ...( ${categoryFixture} ? { category: 'TEST_CATEGORY' } : {}) };
      const session = { user: { id: 'estudiante-prueba' } };
      const own = { ...report, id: 'aviso-propio', autor: session.user.id, tipo: 'perdido', esPropio: true };
      const propiaPrivada = { ...report, id: 'mochila-privada', autor: session.user.id, titulo: 'Mochila negra', tipo: 'perdido', esPropio: true, descripcion: 'Aula privada' };
      const hallazgoMochila = { ...report, id: 'mochila-encontrada', autor: 'Autora de prueba', titulo: 'Mochila azul', tipo: 'encontrado', esPropio: false, descripcion: 'Biblioteca' };
      const perdidaMochila = { ...report, id: 'mochila-perdida', autor: 'Bruno Salazar', titulo: 'Mochila azul', tipo: 'perdido', esPropio: false, descripcion: 'Patio central' };
      const termo = { ...report, id: 'termo-gris', autor: 'Luis Rojas', titulo: 'Termo gris', tipo: 'encontrado', esPropio: false, descripcion: 'Cafetería' };
      export const clienteConfigurado = () => ({
        rpc: async (nombre) => nombre === 'findit_current_profile'
          ? { data: { access_status: 'ACTIVE', role: 'STUDENT' }, error: null }
          : { data: null, error: { message: 'RPC no simulada: ' + nombre } },
        auth: {
        getSession: async () => ({ data: { session }, error: null }),
        onAuthStateChange: callback => {
          queueMicrotask(() => callback('INITIAL_SESSION', session));
          return { data: { subscription: { unsubscribe() {} } } };
        },
      } });
      const service = {
        async cargar() {
          if (window.pruebaLectura.delayLoad) await new Promise(resolve => setTimeout(resolve, 250));
          if (window.pruebaLectura.failProfile) throw Object.assign(Error('No se pudo consultar tu perfil de estudiante.'), { status: window.pruebaLectura.failProfile });
          if (window.pruebaLectura.failLoad === 'network') throw new TypeError('Failed to fetch');
          if (window.pruebaLectura.failLoad) throw Object.assign(Error('No se pudo cargar tu historial.'), { status: window.pruebaLectura.failLoad });
          if (window.pruebaLectura.failCatalog) throw Object.assign(Error('No se pudo cargar el catálogo.'), { status: window.pruebaLectura.failCatalog });
          return { userId: session.user.id, nombre: 'Estudiante de prueba', propios: window.pruebaLectura.emptyHistory ? [] : [own, ...( ${searchFixture} ? [propiaPrivada] : [])], catalogo: window.pruebaLectura.emptyCatalog ? [] : [report, ...(window.pruebaLectura.ownInCatalog ? [{ ...own }] : []), ...( ${categoryFixture} ? [{ ...report, id: 'aviso-otro', titulo: 'Estuche de prueba', category: 'OTHER_TEST_CATEGORY' }] : []), ...( ${searchFixture} ? [hallazgoMochila, perdidaMochila, termo] : [])] };
        },
        async detalle(id) {
          if (id === 'error') throw Error('No se pudo cargar el detalle del reporte.');
          if (id === 'privado') return null;
          if (id === own.id) return { ...own };
          return id === report.id ? report : null;
        },
        async conversaciones() { return [{ id: 'chat-prueba', report_id: report.id }]; },
        async mensajes() {
          if (window.pruebaLectura.failMessages) throw Error('No se pudieron cargar los mensajes.');
          return [{ id: 'mensaje-prueba', sender_id: 'otro', content: 'El cuaderno está en biblioteca.' }];
        },
        async abrirChat() { return 'chat-prueba'; },
        async iniciarOperacion() { return service; },
        async enviar() { window.pruebaLectura.writes++; },
      };
      export const crearServicio = () => service;
    `,
  }));
}

async function connectedWithRealService(page) {
  await page.addInitScript(() => {
    const state = window.__find36State = { scenario: '', settled: [] };
    const session = { user: { id: 'estudiante-prueba' } };
    const report = {
      id: 'aviso-propio', user_id: session.user.id, report_type: 'LOST',
      title: 'Cuaderno de prueba', public_description: 'Biblioteca',
      incident_date: '2026-12-08', status: 'PUBLISHED', photo_path: null,
    };
    const pause = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));
    async function responseFor(resource) {
      const scenario = state.scenario;
      if (resource === 'catalog' && scenario) {
        state.settled.push('catalog');
        return { data: null, error: { message: 'catalog unavailable' }, status: 503 };
      }
      const failingResource = scenario === 'profile' ? 'profiles'
        : scenario === 'history' ? 'reports'
          : scenario === 'conversations' ? 'conversations' : '';
      if (resource === failingResource) {
        await pause(resource === 'conversations' ? 100 : 60);
        state.settled.push(resource);
        const status = resource === 'reports' ? 403 : 401;
        return { data: null, error: { message: 'unauthorized', status }, status };
      }
      if (resource === 'profiles') return { data: { full_name: 'Estudiante de prueba', access_status: 'ACTIVE' }, error: null, status: 200 };
      if (resource === 'reports') return { data: [report], error: null, status: 200 };
      return { data: [], error: null, status: 200 };
    }
    function query(resource) {
      const builder = {
        select() { return this; },
        eq() { return this; },
        order() { return this; },
        single() { return this; },
        then(resolve, reject) { return responseFor(resource).then(resolve, reject); },
      };
      return builder;
    }
    window.__find36Client = {
      auth: {
        getSession: async () => ({ data: { session }, error: null }),
        getUser: async () => ({ data: { user: session.user }, error: null }),
        onAuthStateChange(callback) {
          queueMicrotask(() => callback('INITIAL_SESSION', session));
          return { data: { subscription: { unsubscribe() {} } } };
        },
      },
      from: resource => query(resource),
      rpc(name) {
        if (name === 'findit_current_profile') {
          return Promise.resolve({ data: { access_status: 'ACTIVE', role: 'STUDENT' }, error: null });
        }
        if (name === 'findit_catalog') return query('catalog');
        return Promise.resolve({ data: null, error: { message: 'RPC no simulada: ' + name } });
      },
    };
  });
  await page.route('**/src/lib/supabaseClient.js*', route => route.fulfill({
    contentType: 'text/javascript',
    body: 'export const clienteConfigurado = () => window.__find36Client;',
  }));
  await page.goto('/#/my-publications');
}

test('demo: el chat recibe foco y Escape o Cerrar devuelven el foco al disparador', async ({ page }) => {
  await demo(page);
  await page.goto('/#/home');
  const trigger = page.getByRole('button', { name: /Abrir chat con/ }).filter({ visible: true }).first();
  await trigger.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  const close = dialog.getByRole('button', { name: 'Cerrar chat' });
  await expect(close).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Enviar mensaje' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(close).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test('demo: reintentar una lectura recupera el historial sin recargar ni sobrescribirlo', async ({ page }) => {
  await demo(page);
  await page.goto('/#/my-publications');
  await page.evaluate(() => {
    const record = { id: 'aviso-guardado', autor: 'Bruno Salazar', titulo: 'Calculadora guardada', tipo: 'perdido', descripcion: 'Aula de prueba', fecha: '2026-12-08', visible: true, estado: 'publicado' };
    sessionStorage.setItem('findit.find27.avisos.v1', JSON.stringify([record]));
  });
  await page.route('**/src/features/reportes/almacen.mjs*', async route => {
    const response = await route.fetch();
    const source = await response.text();
    await route.fulfill({ response, body: source.replace('export function leerAvisos(storage) {', `export function leerAvisos(storage) {
      if (!window.lecturaRecuperada) throw Error('No se pudo leer el historial de esta pestaña. Revisa el almacenamiento del navegador.');`) });
  });
  await page.reload();
  await expect(page.getByRole('alert')).toContainText('No se pudo leer el historial');
  await page.evaluate(() => { window.lecturaRecuperada = true; });
  await page.getByRole('button', { name: 'Reintentar lectura del historial' }).click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Calculadora guardada' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Mis publicaciones', exact: true })).toBeFocused();
  expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem('findit.find27.avisos.v1')).length)).toBe(1);
});

test('conectado: el catálogo abre el detalle directo, recargable y con nombre público sin datos privados', async ({ page }) => {
  await connected(page);
  await page.goto('/#/home');
  await expect(page.getByRole('heading', { name: 'Cuaderno de prueba' })).toBeVisible();
  await expect(page.getByText('Publicado por: Autora de prueba')).toBeVisible();
  await page.getByRole('link', { name: 'Ver detalle' }).first().click();
  await expect(page).toHaveURL(/#\/detail\?id=aviso-ajeno/);
  await expect(page.getByRole('heading', { name: 'Cuaderno de prueba', exact: true })).toBeVisible();
  await expect(page.getByText('Estado: Publicado')).toBeVisible();
  await expect(page.getByText(/email|código de estudiante|detalle privado/i)).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Cuaderno de prueba', exact: true })).toBeVisible();
  const openChat = page.getByRole('button', { name: 'Abrir chat privado' });
  await expect(openChat).toBeEnabled();
  await openChat.click();
  await expect(page).toHaveURL(/#\/chat\?id=chat-prueba/);
  await expect(page.getByRole('heading', { name: 'Chat privado' })).toBeVisible();
});

test('conectado: detalle unifica el acceso denegado y el ID inexistente, y separa el error de consulta', async ({ page }) => {
  await connected(page);
  await page.goto('/#/detail?id=privado');
  await expect(page.getByRole('heading', { name: 'Reporte no disponible' })).toBeVisible();
  await expect(page.getByText('No encontramos el reporte o no tienes permiso para verlo.')).toBeVisible();
  await page.goto('/#/detail?id=error');
  await expect(page.getByRole('heading', { name: 'No se pudo cargar el reporte' })).toBeVisible();
  await expect(page.getByRole('alert')).toContainText('No se pudo cargar el detalle');
});

test('conectado: Volver del detalle regresa a la pantalla de origen sin depender de la propiedad', async ({ page }) => {
  await connected(page, { ownInCatalog: true });

  // Aviso propio abierto desde Home -> Volver a Home
  await page.goto('/#/home');
  const ownCardHome = page.locator('article', { hasText: 'Publicado por: estudiante-prueba' });
  await ownCardHome.getByRole('link', { name: 'Ver detalle' }).click();
  await expect(page).toHaveURL(/#\/detail\?id=aviso-propio$/);
  await expect(page.getByRole('link', { name: 'Volver a Home' })).toHaveAttribute('href', '#/home');
  await expect(page.getByRole('link', { name: 'Volver a Mis publicaciones' })).toHaveCount(0);

  // Aviso propio abierto desde Mis publicaciones -> Volver a Mis publicaciones
  await page.goto('/#/my-publications');
  const ownCardMine = page.locator('article', { hasText: 'Publicado por: estudiante-prueba' });
  await ownCardMine.getByRole('link', { name: 'Ver detalle' }).click();
  await expect(page).toHaveURL(/#\/detail\?id=aviso-propio&from=my-publications$/);
  const backToMine = page.getByRole('link', { name: 'Volver a Mis publicaciones' });
  await expect(backToMine).toHaveAttribute('href', '#/my-publications');
  await backToMine.click();
  await expect(page).toHaveURL(/#\/my-publications$/);

  // Aviso ajeno abierto desde Home -> Volver a Home
  await page.goto('/#/home');
  const otherCard = page.locator('article', { hasText: 'Publicado por: Autora de prueba' });
  await otherCard.getByRole('link', { name: 'Ver detalle' }).click();
  await expect(page).toHaveURL(/#\/detail\?id=aviso-ajeno$/);
  const backToHome = page.getByRole('link', { name: 'Volver a Home' });
  await expect(backToHome).toHaveAttribute('href', '#/home');
  await backToHome.click();
  await expect(page).toHaveURL(/#\/home$/);
});

test('conectado: la carga se anuncia antes de resolver el catálogo', async ({ page }) => {
  await connected(page, { delayLoad: true });
  await page.goto('/#/home');
  await expect(page.getByRole('status')).toContainText('Cargando tus publicaciones');
  await expect(page.getByRole('heading', { name: 'Cuaderno de prueba' })).toBeVisible();
});

test('conectado: catálogo vacío muestra un estado distinto', async ({ page }) => {
  await connected(page, { emptyCatalog: true });
  await page.goto('/#/home');
  await expect(page.getByRole('heading', { name: 'Todavía no hay avisos publicados' })).toBeVisible();
});

test('conectado: Mis publicaciones explica el historial vacío y ofrece publicar', async ({ page }) => {
  await connected(page, { emptyHistory: true });
  await page.goto('/#/my-publications');
  await expect(page.getByRole('heading', { name: 'Todavía no tienes reportes' })).toBeVisible();
  await expect(page.getByText('Cuando publiques un objeto, aparecerá aquí.', { exact: true })).toBeVisible();
  await expect(page.getByRole('main').getByRole('link', { name: 'Publicar un objeto' })).toHaveAttribute('href', '#/new');
});

test('conectado: un error al actualizar el historial oculta el estado vacío hasta recuperar la consulta', async ({ page }) => {
  await connected(page, { emptyHistory: true });
  await page.goto('/#/my-publications');
  const emptyHeading = page.getByRole('heading', { name: 'Todavía no tienes reportes' });
  await expect(emptyHeading).toBeVisible();
  await page.evaluate(() => {
    window.pruebaLectura.failLoad = 503;
    window.dispatchEvent(new Event('focus'));
  });
  await expect(page.getByRole('alert')).toContainText('No se pudo cargar tu historial');
  await expect(emptyHeading).toHaveCount(0);
  await page.evaluate(() => { window.pruebaLectura.failLoad = false; });
  await page.getByRole('button', { name: 'Reintentar carga' }).click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(emptyHeading).toBeVisible();
});

test('conectado: errores temporales conservan el historial y 401/403 retiran los reportes privados', async ({ page }) => {
  await connected(page);
  await page.goto('/#/my-publications');
  const ownReport = page.getByRole('heading', { name: 'Cuaderno de prueba' });
  await expect(ownReport).toBeVisible();

  for (const status of [503, 'network']) {
    await page.evaluate(value => {
      window.pruebaLectura.failLoad = value;
      window.dispatchEvent(new Event('focus'));
    }, status);
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(ownReport).toBeVisible();
    await page.evaluate(() => { window.pruebaLectura.failLoad = false; });
    await page.getByRole('button', { name: 'Reintentar carga' }).click();
    await expect(page.getByRole('alert')).toHaveCount(0);
    await expect(ownReport).toBeVisible();
  }

  for (const status of [401, 403]) {
    await page.evaluate(value => {
      window.pruebaLectura.failLoad = value;
      window.dispatchEvent(new Event('focus'));
    }, status);
    await expect(page.getByRole('alert')).toContainText('No se pudo cargar tu historial');
    await expect(ownReport).toHaveCount(0);
    await expect(page.getByText('No se pudo cargar tu espacio de estudiante.')).toBeVisible();
    await page.evaluate(() => { window.pruebaLectura.failLoad = false; });
    await page.getByRole('button', { name: 'Reintentar carga' }).click();
    await expect(page.getByRole('alert')).toHaveCount(0);
    await expect(ownReport).toBeVisible();
  }
});

test('conectado: un 401/403 privado posterior prevalece sobre el error temprano del catálogo en el flujo real', async ({ page }) => {
  await connectedWithRealService(page);
  const ownReport = page.getByRole('heading', { name: 'Cuaderno de prueba' });
  await expect(ownReport).toBeVisible();

  for (const [scenario, message, failedResource] of [
    ['profile', 'No se pudo consultar tu perfil de estudiante', 'profiles'],
    ['history', 'No se pudo cargar tu historial', 'reports'],
    ['conversations', 'No se pudieron cargar tus conversaciones', 'conversations'],
  ]) {
    await page.evaluate(value => {
      window.__find36State.scenario = value;
      window.__find36State.settled = [];
      window.dispatchEvent(new Event('focus'));
    }, scenario);
    await expect(page.getByRole('alert')).toContainText(message);
    await expect(page.getByRole('alert')).not.toContainText('catálogo');
    await expect.poll(() => page.evaluate(() => window.__find36State.settled)).toContain('catalog');
    const settled = await page.evaluate(() => window.__find36State.settled);
    expect(settled.indexOf('catalog')).toBeLessThan(settled.indexOf(failedResource));
    await expect(ownReport).toHaveCount(0);
    await expect(page.getByText('No se pudo cargar tu espacio de estudiante.')).toBeVisible();

    await page.evaluate(() => { window.__find36State.scenario = ''; });
    await page.getByRole('button', { name: 'Reintentar carga' }).click();
    await expect(page.getByRole('alert')).toHaveCount(0);
    await expect(ownReport).toBeVisible();
  }
});

test('conectado: un error del catálogo conserva la búsqueda sin coincidencias y su reintento', async ({ page }) => {
  await connected(page);
  await page.goto('/#/home');
  await expect(page.getByRole('heading', { name: 'Cuaderno de prueba' })).toBeVisible();
  const buscador = page.getByRole('textbox', { name: 'Buscar por nombre del objeto' });
  await buscador.fill('sin-coincidencias-xyz');
  await expect(page.getByRole('heading', { name: 'No encontramos objetos' })).toBeVisible();

  await page.evaluate(() => {
    window.pruebaLectura.failCatalog = 403;
    window.dispatchEvent(new Event('focus'));
  });
  await expect(page.getByRole('alert')).toContainText('No se pudo cargar el catálogo');
  await expect(page.getByRole('heading', { name: 'No encontramos objetos' })).toBeVisible();
  await expect(buscador).toHaveValue('sin-coincidencias-xyz');
  await expect(page.getByText('No se pudo cargar tu espacio de estudiante.')).toHaveCount(0);

  await page.evaluate(() => { window.pruebaLectura.failCatalog = false; });
  await page.getByRole('button', { name: 'Reintentar carga' }).click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'No encontramos objetos' })).toBeVisible();
  await expect(buscador).toHaveValue('sin-coincidencias-xyz');
});

test('conectado: un error del catálogo no oculta el estado vacío de Mis publicaciones', async ({ page }) => {
  await connected(page, { emptyHistory: true });
  await page.goto('/#/my-publications');
  const vacio = page.getByRole('heading', { name: 'Todavía no tienes reportes' });
  await expect(vacio).toBeVisible();

  await page.evaluate(() => {
    window.pruebaLectura.failCatalog = 403;
    window.dispatchEvent(new Event('focus'));
  });
  await expect(page.getByRole('alert')).toContainText('No se pudo cargar el catálogo');
  await expect(vacio).toBeVisible();

  await page.evaluate(() => { window.pruebaLectura.failCatalog = false; });
  await page.getByRole('button', { name: 'Reintentar carga' }).click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(vacio).toBeVisible();
});

test('conectado: un error del catálogo conserva los reportes de Mis publicaciones', async ({ page }) => {
  await connected(page);
  await page.goto('/#/my-publications');
  const propio = page.getByRole('heading', { name: 'Cuaderno de prueba' });
  await expect(propio).toBeVisible();

  await page.evaluate(() => {
    window.pruebaLectura.failCatalog = 403;
    window.dispatchEvent(new Event('focus'));
  });
  await expect(page.getByRole('alert')).toContainText('No se pudo cargar el catálogo');
  await expect(propio).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Todavía no tienes reportes' })).toHaveCount(0);
  await expect(page.getByText('No se pudo cargar tu espacio de estudiante.')).toHaveCount(0);

  await page.evaluate(() => { window.pruebaLectura.failCatalog = false; });
  await page.getByRole('button', { name: 'Reintentar carga' }).click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(propio).toBeVisible();
});

test('conectado: un error del catálogo no afirma que el catálogo está vacío', async ({ page }) => {
  await connected(page, { emptyCatalog: true });
  await page.goto('/#/home');
  const vacio = page.getByRole('heading', { name: 'Todavía no hay avisos publicados' });
  await expect(vacio).toBeVisible();

  await page.evaluate(() => {
    window.pruebaLectura.failCatalog = 403;
    window.dispatchEvent(new Event('focus'));
  });
  await expect(page.getByRole('alert')).toContainText('No se pudo cargar el catálogo');
  await expect(vacio).toHaveCount(0);

  await page.evaluate(() => { window.pruebaLectura.failCatalog = false; });
  await page.getByRole('button', { name: 'Reintentar carga' }).click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(vacio).toBeVisible();
});

test('conectado: un error inicial del catálogo se recupera con Reintentar carga', async ({ page }) => {
  await connected(page, { failCatalog: true });
  await page.goto('/#/home');
  await expect(page.getByRole('alert')).toContainText('No se pudo cargar el catálogo');
  await expect(page.getByRole('heading', { name: 'Cuaderno de prueba' })).toHaveCount(0);

  await page.evaluate(() => { window.pruebaLectura.failCatalog = false; });
  await page.getByRole('button', { name: 'Reintentar carga' }).click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Cuaderno de prueba' })).toBeVisible();
});

test('conectado: Escape y Volver retornan al aviso o conversación que abrió el chat', async ({ page, baseURL }) => {
  await connected(page);
  for (const source of ['/#/home', '/#/published?id=aviso-propio']) {
    await page.goto(source);
    const trigger = page.getByRole('button', { name: /Abrir chat.*Cuaderno de prueba/ });
    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Chat privado', exact: true })).toBeFocused();
    await page.getByRole('textbox', { name: 'Mensaje', exact: true }).focus();
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL(new URL(source, baseURL).href);
    await expect(trigger).toBeFocused();
  }
  await page.getByRole('link', { name: 'Chats', exact: true }).click();
  const conversation = page.getByRole('link', { name: 'Cuaderno de prueba · Abrir conversación' });
  await conversation.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Chat privado', exact: true })).toBeFocused();
  await page.getByRole('link', { name: 'Volver a Chats' }).click();
  await expect(conversation).toBeFocused();
  expect(await page.evaluate(() => window.pruebaLectura.writes)).toBe(0);
});

test('conectado: reintentar una lectura recupera Home y su foco', async ({ page }) => {
  await connected(page, { failLoad: true });
  await page.goto('/#/home');
  await expect(page.getByRole('alert')).toContainText('No se pudo cargar tu historial');
  const retry = page.getByRole('button', { name: 'Reintentar carga' });
  await retry.evaluate(button => button.addEventListener('click', () => { window.pruebaLectura.failLoad = false; }, { capture: true, once: true }));
  await retry.click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Buscar objetos', exact: true })).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Cuaderno de prueba' })).toBeVisible();
});

test('conectado: un error inicial del perfil conserva el reintento de carga', async ({ page }) => {
  await connected(page, { failProfile: 403 });
  await page.goto('/#/home');
  await expect(page.getByRole('alert')).toContainText('No se pudo consultar tu perfil');
  await expect(page.getByText('No se pudo cargar tu espacio de estudiante.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Cuaderno de prueba' })).toHaveCount(0);

  await page.evaluate(() => { window.pruebaLectura.failProfile = false; });
  await page.getByRole('button', { name: 'Reintentar carga' }).click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Cuaderno de prueba' })).toBeVisible();
});

test('conectado: las categorías del filtro salen solo de los reportes y Limpiar filtros las restablece', async ({ page }) => {
  await connected(page, { categoryFixture: true });
  await page.goto('/#/home');
  const category = page.getByRole('combobox', { name: 'Filtrar por categoría' });
  await expect(category).toHaveValue('');
  await expect(category.locator('option')).toHaveText(['Todas', 'TEST_CATEGORY', 'OTHER_TEST_CATEGORY']);
  await expect(page.getByText('2 resultados')).toBeVisible();
  await category.selectOption('TEST_CATEGORY');
  await expect(page.getByText('1 resultado', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Cuaderno de prueba' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Estuche de prueba' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Limpiar filtros' }).click();
  await expect(category).toHaveValue('');
  await expect(page.getByText('2 resultados')).toBeVisible();
});

test('conectado: FIND-29 busca por nombre y combina con el tipo sin mostrar avisos no autorizados', async ({ page }, testInfo) => {
  await connected(page, { searchFixture: true });
  await page.goto('/#/home');
  const input = page.getByLabel('Buscar por nombre del objeto');
  const filter = page.getByRole('combobox', { name: 'Filtrar por tipo' });
  await expect(page.getByText('4 resultados')).toBeVisible();

  // «mochila» + Todos: aparecen la encontrada y la perdida; el termo y la privada quedan fuera.
  await input.fill('mochila');
  await expect(page.getByRole('heading', { name: 'Mochila azul' })).toHaveCount(2);
  await expect(page.getByRole('heading', { name: 'Termo gris' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Mochila negra' })).toHaveCount(0);
  await expect(page.getByText('2 resultados')).toBeVisible();

  // Alguien lo encontró: solo la mochila del hallazgo.
  await filter.selectOption({ label: 'Alguien lo encontró' });
  await expect(page.getByRole('heading', { name: 'Mochila azul' })).toHaveCount(1);
  await expect(page.locator('article', { hasText: 'Mochila azul' })).toContainText('ALGUIEN LO ENCONTRÓ');
  await expect(page.getByText('1 resultado para «mochila»')).toBeVisible();

  // Alguien lo perdió: solo la mochila de la pérdida.
  await filter.selectOption({ label: 'Alguien lo perdió' });
  await expect(page.getByRole('heading', { name: 'Mochila azul' })).toHaveCount(1);
  await expect(page.locator('article', { hasText: 'Mochila azul' })).toContainText('SU DUEÑO LO BUSCA');

  // Sin coincidencias muestra el estado vacío.
  await input.fill('paraguas');
  await expect(page.getByRole('heading', { name: 'No encontramos objetos' })).toBeVisible();
  await expect(page.getByText('Prueba con otro nombre o limpia los filtros.')).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('find29-sin-coincidencias.png') });

  // Limpiar filtros recupera todo el catálogo autorizado.
  await page.getByRole('button', { name: 'Limpiar filtros' }).click();
  await expect(input).toHaveValue('');
  await expect(filter).toHaveValue('Todos');
  await expect(page.getByText('4 resultados')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Mochila negra' })).toHaveCount(0);

  // La privada solo aparece en el historial propio, no en Home.
  await page.goto('/#/my-publications');
  await expect(page.getByRole('heading', { name: 'Mochila negra' })).toBeVisible();
});

test('conectado: recuperar mensajes preserva el borrador y permite continuar con teclado', async ({ page }) => {
  await connected(page, { failMessages: true });
  await page.goto('/#/chat?id=chat-prueba');
  await expect(page.getByRole('alert')).toContainText('No se pudieron cargar los mensajes');
  const draft = page.getByRole('textbox', { name: 'Mensaje', exact: true });
  await draft.fill('Borrador que todavía no envié.');
  const retry = page.getByRole('button', { name: 'Actualizar mensajes' });
  await retry.evaluate(button => button.addEventListener('click', () => { window.pruebaLectura.failMessages = false; }, { capture: true, once: true }));
  await retry.click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByText('El cuaderno está en biblioteca.', { exact: true })).toBeVisible();
  await expect(draft).toHaveValue('Borrador que todavía no envié.');
  await expect(draft).toBeFocused();
  expect(await page.evaluate(() => window.pruebaLectura.writes)).toBe(0);
});


for (const [vista, ruta, campo] of [
  ['formulario', '/#/new', 'Nombre del objeto'],
  ['chat', '/#/chat?id=chat-prueba', 'Mensaje'],
]) {
  test('una recarga automática conserva el borrador del ' + vista, async ({ page }) => {
    await connected(page);
    await page.goto(ruta);
    const borrador = page.getByRole('textbox', { name: campo, exact: true });
    const texto = 'Borrador de prueba sin enviar';
    await borrador.fill(texto);
    await page.evaluate(() => {
      window.pruebaLectura.failLoad = 503;
      window.dispatchEvent(new Event('focus'));
    });
    await expect(page.getByRole('alert')).toContainText('No se pudo cargar tu historial');
    await expect(borrador).toHaveValue(texto);
    await page.evaluate(() => { window.pruebaLectura.failLoad = false; });
    await page.getByRole('button', { name: 'Reintentar carga' }).click();
    await expect(page.getByRole('alert')).toHaveCount(0);
    await expect(borrador).toHaveValue(texto);
    expect(await page.evaluate(() => window.pruebaLectura.writes)).toBe(0);

    await page.evaluate(() => {
      window.pruebaLectura.failLoad = 403;
      window.dispatchEvent(new Event('focus'));
    });
    await expect(page.getByText('No se pudo cargar tu espacio de estudiante.')).toBeVisible();
    await expect(borrador).toHaveCount(0);
  });
}
