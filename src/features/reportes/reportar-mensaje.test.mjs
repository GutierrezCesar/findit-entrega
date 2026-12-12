import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearServicio } from './servidor.mjs';

function prepararRPC(respuesta) {
  const solicitudes = [];
  const client = {
    auth: { getSession: async () => ({ data: { session: { user: { id: 'estudiante' }, access_token: 'sesion-actual' } } }) },
    rpc(nombre, argumentos) {
      return { setHeader(cabecera, valor) {
        solicitudes.push({ nombre, argumentos, cabecera, valor });
        return Promise.resolve(respuesta);
      } };
    },
  };
  return { servicio: crearServicio(client), solicitudes };
}

test('reportar vincula solo el mensaje elegido y el motivo con la sesión que inició el envío', async () => {
  const { servicio, solicitudes } = prepararRPC({ data: 'incidente-creado', error: null });
  const accion = await servicio.iniciarOperacion('estudiante');
  assert.equal(await accion.reportarMensaje('chat', 'mensaje-ajeno', '  Motivo ficticio  '), 'incidente-creado');
  assert.deepEqual(solicitudes, [{
    nombre: 'findit_report_message',
    argumentos: { p_chat: 'chat', p_message: 'mensaje-ajeno', p_description: 'Motivo ficticio' },
    cabecera: 'Authorization', valor: 'Bearer sesion-actual',
  }]);
});

test('reportar requiere motivo y solo confirma con el identificador del incidente guardado', async () => {
  const { servicio, solicitudes } = prepararRPC({ data: null, error: null });
  const accion = await servicio.iniciarOperacion('estudiante');
  await assert.rejects(accion.reportarMensaje('chat', 'mensaje-ajeno', '  '), /motivo/i);
  assert.equal(solicitudes.length, 0);
  await assert.rejects(accion.reportarMensaje('chat', 'mensaje-ajeno', 'Motivo ficticio'), /confirmar/i);

  const rechazado = prepararRPC({ data: null, error: { code: '42501' }, status: 403 });
  await assert.rejects(rechazado.servicio.reportarMensaje('chat', 'mensaje-ajeno', 'Motivo ficticio'), { status: 403 });
});

test('se reserva solo una captura válida y su reintento conserva incidente y sesión', async () => {
  const solicitudes = [], subidas = [];
  const captura = { type: 'image/png', size: 1024 };
  let vigente = true;
  const respuestas = [{ error: { message: 'Conexión interrumpida' } }, { error: { code: 'ResourceAlreadyExists' } }];
  const accion = crearServicio({
    rpc(nombre, argumentos) {
      solicitudes.push({ nombre, argumentos });
      return { setHeader() { return { data: 'incidente-creado' }; } };
    },
    storage: { from(bucket) { return { upload(ruta, archivo, opciones) {
      subidas.push({ bucket, ruta, archivo, opciones });
      return respuestas.shift();
    } }; } },
  }, { userId: 'estudiante', token: 'sesion-inicial', vigente: () => vigente });

  for (const invalida of [{ type: 'image/gif', size: 40 }, { type: 'image/png', size: 5242881 }]) {
    await assert.rejects(accion.reportarMensaje('chat', 'ajeno', 'Motivo', invalida));
  }
  assert.equal(solicitudes.length, 0);
  const id = await accion.reportarMensaje('chat', 'ajeno', 'Motivo', captura);
  assert.deepEqual(solicitudes, [{ nombre: 'findit_report_message', argumentos: {
    p_chat: 'chat', p_message: 'ajeno', p_description: 'Motivo', p_has_evidence: true,
  } }]);
  await assert.rejects(accion.adjuntarCaptura(id, captura));
  await accion.adjuntarCaptura(id, captura);
  assert.equal(solicitudes.length, 1);
  assert.equal(subidas.length, 2);
  for (const subida of subidas) {
    assert.equal(subida.bucket, 'incident-evidence');
    assert.equal(subida.ruta, 'incidente-creado/capture');
    assert.equal(subida.archivo, captura);
    assert.equal(subida.opciones.upsert, false);
    assert.equal(subida.opciones.headers.Authorization, 'Bearer sesion-inicial');
  }
  vigente = false;
  await assert.rejects(accion.adjuntarCaptura(id, captura), /sesión cambió/);
  assert.equal(subidas.length, 2);
});

test('consultar un reporte conserva la identidad, distingue el caso reservado de la ausencia y propaga fallos', async () => {
  const caso = { id: 'caso', description: 'Original', evidence_pending: true };
  for (const filas of [[], [caso]]) {
    const { servicio, solicitudes } = prepararRPC({ data: filas });
    const accion = await servicio.iniciarOperacion('estudiante');
    assert.deepEqual(await accion.consultarReporte('chat', 'ajeno'), filas[0] ?? null);
    assert.deepEqual(solicitudes, [{ nombre: 'findit_my_message_report',
      argumentos: { p_chat: 'chat', p_message: 'ajeno' }, cabecera: 'Authorization', valor: 'Bearer sesion-actual' }]);
  }
  const { servicio } = prepararRPC({ error: { code: '42501' }, status: 403 });
  await assert.rejects(servicio.consultarReporte('chat', 'ajeno'), { status: 403 });
});

test('omitir la captura actúa sobre el caso con el token de la operación y propaga errores', async () => {
  const { servicio, solicitudes } = prepararRPC({ data: null });
  const accion = await servicio.iniciarOperacion('estudiante');
  await accion.omitirCaptura('caso');
  assert.deepEqual(solicitudes, [{ nombre: 'findit_omit_incident_evidence',
    argumentos: { p_incident: 'caso' }, cabecera: 'Authorization', valor: 'Bearer sesion-actual' }]);
  const rechazado = prepararRPC({ error: { code: '42501' }, status: 403 });
  await assert.rejects(rechazado.servicio.omitirCaptura('caso'), { status: 403 });
});
