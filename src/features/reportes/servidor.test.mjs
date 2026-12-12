import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearServicio, clienteConfigurado } from './servidor.mjs';
import { createClient } from '@supabase/supabase-js';

test('una configuración incompleta no activa la demo', () => {
  assert.equal(clienteConfigurado({}), null);
  assert.throws(() => clienteConfigurado({ VITE_SUPABASE_URL: 'http://localhost:54321' }), /configur/i);
});

test('publicar delega la identidad al servidor y conserva los datos validados', async () => {
  const calls = [];
  const client = {
    auth: { getSession: async () => ({ data: { session: { user: { id: 'estudiante' }, access_token: 'token-estudiante' } }, error: null }) },
    rpc: (name, args) => { calls.push([name, args]); return { setHeader() { return Promise.resolve({ data: 'nuevo-id', error: null }); } }; },
  };
  const datos = { tipo: 'perdido', titulo: ' Mochila ', descripcion: 'Biblioteca', fecha: '2026-12-07', autor: 'otro' };
  assert.equal(await crearServicio(client).publicar(datos), 'nuevo-id');
  assert.deepEqual(calls, [['findit_publish', { p_type: 'LOST', p_title: 'Mochila', p_description: 'Biblioteca', p_date: '2026-12-07' }]]);
});

test('un error al abrir una conversación se comunica y no se inventa un chat', async () => {
  const client = { auth: { getSession: async () => ({ data: { session: { user: { id: 'estudiante' }, access_token: 'token-estudiante' } }, error: null }) }, rpc: () => ({ setHeader: () => Promise.resolve({ data: null, error: { message: 'denegado' } }) }) };
  await assert.rejects(crearServicio(client).abrirChat('aviso-1'), /conversación/);
});

test('el detalle usa findit_report_detail y no devuelve un reporte inaccesible', async () => {
  const calls = [];
  let currentRow = {
    id: 'reporte-publico', report_type: 'FOUND', title: 'Mochila',
    description: 'Biblioteca', incident_date: '2026-12-07',
    status: 'PUBLISHED', full_name: 'Autora de prueba', photo_path: null,
  };
  const client = {
    auth: { getUser: async () => ({ data: { user: { id: 'estudiante' } }, error: null }) },
    rpc(name, args) {
      calls.push(['rpc', name, args]);
      return {
        maybeSingle() { calls.push(['maybeSingle', name]); return Promise.resolve({ data: currentRow, error: null, status: 200 }); },
      };
    },
  };
  const service = crearServicio(client);
  const detail = await service.detalle('reporte-publico');
  assert.equal(detail.id, 'reporte-publico');
  assert.equal(detail.estado, 'publicado');
  assert.equal(detail.autor, 'Autora de prueba');
  assert.deepEqual(calls, [
    ['rpc', 'findit_report_detail', { p_report: 'reporte-publico' }],
    ['maybeSingle', 'findit_report_detail'],
  ]);
  currentRow = null;
  assert.equal(await service.detalle('reporte-privado-ajeno'), null);
});

function sessionClient() {
  let current = 'A';
  let resolveRead;
  let delayTable;
  let switchAtDispatch = false;
  const mutations = [];
  function query(table, mutation = false) {
    const headers = new Headers();
    const builder = {
      select() { return this; }, eq() { return this; }, order() { return this; }, single() { return this; },
      setHeader(name, value) { headers.set(name, value); return this; },
      async then(resolve, reject) {
        try {
          if (table === delayTable) await new Promise(resolve => { resolveRead = resolve; });
          if (mutation) {
            if (switchAtDispatch) current = 'B';
            const token = headers.get('Authorization') || `Bearer token-${current}`;
            mutations.push({ table, token });
          }
          const data = table === 'profiles' ? { full_name: 'Estudiante', access_status: 'ACTIVE' } : mutation ? 'created' : [];
          return resolve({ data, error: null });
        } catch (error) { return reject(error); }
      },
    };
    return builder;
  }
  return {
    client: {
      auth: {
        getSession: async () => ({ data: { session: { user: { id: current }, access_token: `token-${current}` } }, error: null }),
        getUser: async () => ({ data: { user: { id: current } }, error: null }),
      },
      from: table => query(table),
      rpc: name => query(name, name !== 'findit_catalog'),
    },
    mutations,
    switchSession() { current = 'B'; },
    switchOnDispatch() { switchAtDispatch = true; },
    delay(table) { delayTable = table; },
    async waitForRead() { while (!resolveRead) await new Promise(resolve => setImmediate(resolve)); },
    release() { resolveRead(); },
  };
}
const validReport = { tipo: 'perdido', titulo: 'Mochila', descripcion: 'Biblioteca', fecha: '2026-12-07' };

for (const kind of ['publicacion', 'mensaje']) {
  test(`${kind}: una lectura diferida no muta después de desmontar la sesión A`, async () => {
    const state = sessionClient();
    let mounted = true;
    const action = await crearServicio(state.client).iniciarOperacion('A', () => mounted);
    state.delay(kind === 'publicacion' ? 'reports' : 'messages');
    const operation = (async () => {
      if (kind === 'publicacion') { await action.cargar(); return action.publicar(validReport); }
      await action.mensajes('chat-A'); return action.enviar('chat-A', 'Mensaje de A');
    })();
    await state.waitForRead();
    state.switchSession(); mounted = false;
    state.release();
    await assert.rejects(operation, /sesión cambió/);
    assert.deepEqual(state.mutations, []);
  });
}

for (const kind of ['publicacion', 'mensaje', 'chat']) {
  test(`${kind}: el RPC mantiene el token A aunque la sesión cambie al despacharlo`, async () => {
    const state = sessionClient();
    const action = await crearServicio(state.client).iniciarOperacion('A');
    state.switchOnDispatch();
    if (kind === 'publicacion') await action.publicar(validReport);
    if (kind === 'mensaje') await action.enviar('chat-A', 'Mensaje de A');
    if (kind === 'chat') await action.abrirChat('aviso-A');
    assert.equal(state.mutations.length, 1);
    assert.equal(state.mutations[0].token, 'Bearer token-A');
  });
}

test('rechaza iniciar una operación A si getSession ya devuelve B', async () => {
  const state = sessionClient();
  state.switchSession();
  await assert.rejects(crearServicio(state.client).iniciarOperacion('A'), /sesión cambió/);
  assert.deepEqual(state.mutations, []);
});


test('el cliente Supabase conserva Authorization A al obtener una sesión B para el transporte', async () => {
  for (const kind of ['publicacion', 'mensaje', 'chat']) {
    const requests = [];
    let current = 'A';
    const client = createClient('https://findit.invalid', 'public-test-key', {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { fetch: async (_url, options) => {
        requests.push(new Headers(options.headers).get('Authorization'));
        return new Response(JSON.stringify('created'), { status: 200, headers: { 'Content-Type': 'application/json' } });
      } },
    });
    client.auth.getSession = async () => {
      const session = { user: { id: current }, access_token: `token-${current}` };
      current = 'B';
      return { data: { session }, error: null };
    };
    // Keep the public signatures used by scripts. The first session read binds A;
    // Supabase's lazy fetch obtains B but must respect this request's A header.
    const service = crearServicio(client);
    if (kind === 'publicacion') await service.publicar(validReport);
    if (kind === 'mensaje') await service.enviar('chat-A', 'Mensaje de A');
    if (kind === 'chat') await service.abrirChat('aviso-A');
    assert.deepEqual(requests, ['Bearer token-A'], kind);
  }
});

test('las lecturas conservan el estado HTTP, incluso al fallar la conexión', async () => {
  for (const status of [0, 503, 403]) {
    const error = { message: 'Fallo de lectura' };
    const query = { select() { return this; }, order() { return { data: null, error, status }; } };
    const service = crearServicio({ from: () => query });
    await assert.rejects(service.conversaciones(), fallo => fallo.status === status && fallo.cause === error);
  }
});
