import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buscarCoincidencias } from './coincidencias.mjs';
import { leerAvisos, guardarAviso } from './almacen.mjs';

const perdido = { id: '1', tipo: 'perdido', titulo: 'Mochila de tela', autor: 'Bruno', fecha: '2026-12-07', descripcion: 'Biblioteca', estado: 'publicado', visible: true };
const hallazgo = { ...perdido, tipo: 'encontrado', autor: 'Ana', id: '2' };

test('un material compartido no identifica el objeto', () => {
  const estuche = { ...hallazgo, titulo: 'Estuche de tela' };
  const otraMochila = { ...hallazgo, id: '3', autor: 'Luis', titulo: 'Mochila gris' };
  assert.deepEqual(buscarCoincidencias(perdido, [estuche, hallazgo, otraMochila]), [hallazgo, otraMochila]);
});

test('un historial ilegible no se sobrescribe al publicar', () => {
  for (const contenido of ['{', '{}', '[null]', '[{}]']) {
    const storage = { getItem: () => contenido, setItem: () => assert.fail('Se intentó sobrescribir el historial') };
    assert.throws(() => leerAvisos(storage), /leer/);
    assert.throws(() => guardarAviso(perdido, storage), /leer/);
  }
});

test('un fallo de escritura deja el envío disponible para reintentar', () => {
  let contenido = null;
  const storage = { getItem: () => contenido, setItem: () => { throw Error('Quota'); } };
  assert.throws(() => guardarAviso(perdido, storage), /guardar/);
  storage.setItem = (_, valor) => { contenido = valor; };
  const guardado = guardarAviso(perdido, storage);
  assert.deepEqual(leerAvisos(storage), [guardado]);
});
