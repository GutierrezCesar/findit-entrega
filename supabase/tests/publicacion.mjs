// Usa dos estudiantes ficticios activos en una instancia de desarrollo autorizada.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { crearServicio } from '../../src/features/reportes/servidor.mjs';
import { buscarCoincidencias } from '../../src/features/reportes/coincidencias.mjs';

const { FINDIT_TEST_URL: url, FINDIT_TEST_PUBLIC_KEY: key } = process.env;
async function estudiante(letra) {
  const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await client.auth.signInWithPassword({
    email: process.env['FINDIT_TEST_EMAIL_' + letra], password: process.env['FINDIT_TEST_PASSWORD_' + letra],
  });
  assert.ifError(error);
  return crearServicio(client);
}

const nombre = 'Objeto' + randomUUID().replaceAll('-', '');
const datos = { titulo: nombre, fecha: new Date().toISOString().slice(0, 10), descripcion: 'Prueba ficticia de FIND-27 en la biblioteca.' };
const [a, b] = await Promise.all([estudiante('A'), estudiante('B')]);
const hallazgo = await a.publicar({ ...datos, tipo: 'encontrado' });
const antes = await a.cargar();
assert.deepEqual(buscarCoincidencias(antes.propios.find(item => item.id === hallazgo), antes.catalogo), []);
await assert.rejects(b.publicar({ ...datos, titulo: '', tipo: 'perdido' }));
const antesDePublicar = await b.cargar();
const perdida = await b.publicar({ ...datos, tipo: 'perdido' });
const [vistaA, vistaB] = await Promise.all([a.cargar(), b.cargar()]);
assert.notEqual(vistaA.userId, vistaB.userId);
assert.equal(vistaB.propios.length, antesDePublicar.propios.length + 1);
for (const [vista, mio, otro] of [[vistaA, hallazgo, perdida], [vistaB, perdida, hallazgo]]) {
  const aviso = vista.propios.find(item => item.id === mio);
  assert.ok(aviso);
  assert.ok(!vista.propios.some(item => item.id === otro));
  assert.ok(vista.catalogo.some(item => item.id === otro));
  assert.deepEqual(buscarCoincidencias(aviso, vista.catalogo).map(item => item.id), [otro]);
}
const chat = await b.abrirChat(hallazgo);
assert.equal(await b.abrirChat(hallazgo), chat);
await b.enviar(chat, '¿Lo encontraste en la biblioteca?');
const bandeja = await a.conversaciones();
assert.ok(bandeja.some(item => item.id === chat && item.report_id === hallazgo));
await a.enviar(chat, 'Sí, coordinemos la entrega.');
for (const servicio of [a, b]) {
  const mensajes = await servicio.mensajes(chat);
  assert.deepEqual(mensajes.map(m => m.sender_id), [vistaB.userId, vistaA.userId]);
}
const nuevaSesion = await estudiante('B');
assert.ok((await nuevaSesion.cargar()).propios.some(item => item.id === perdida));
assert.equal((await nuevaSesion.mensajes(chat)).length, 2);
console.log('OK: dos sesiones de estudiante, publicación, historial privado, catálogo cruzado, coincidencias y chat con respuesta persistente.');
