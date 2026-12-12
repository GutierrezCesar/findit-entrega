import test from 'node:test';
import assert from 'node:assert/strict';
import { buscarCoincidencias } from './coincidencias.mjs';
import { prepararReporte } from './formulario.mjs';

const aviso = { titulo: 'Una mochila azul', tipo: 'perdido', autor: 'bruno', estado: 'publicado', visible: true };
const candidata = { ...aviso, titulo: 'MOCHILA gris', tipo: 'encontrado', autor: 'ana' };

test('una pérdida sugiere hallazgos del mismo objeto de otras personas', () => {
  const alternativas = [
    candidata, { ...candidata, titulo: 'Estuche azul' }, { ...candidata, autor: 'bruno' },
    { ...candidata, visible: false }, { ...candidata, estado: 'recuperado' }, aviso,
  ];
  assert.deepEqual(buscarCoincidencias(aviso, alternativas), [candidata]);
});

test('un hallazgo sugiere pérdidas y un objeto distinto deja el resultado vacío', () => {
  assert.deepEqual(buscarCoincidencias(candidata, [aviso]), [aviso]);
  assert.deepEqual(buscarCoincidencias({ ...candidata, titulo: 'Calculadora' }, [aviso]), []);
});

test('se publica con un único texto para la descripción y el lugar', () => {
  const datos = { tipo: 'encontrado', titulo: ' Llaves ', fecha: '2026-12-07', descripcion: 'Sobre la mesa de lectura.' };
  const nuevo = prepararReporte(datos, 'bruno');
  assert.equal(nuevo.estado, 'publicado');
  assert.equal(nuevo.titulo, 'Llaves');
  assert.equal(nuevo.descripcion, datos.descripcion);
  assert.equal(nuevo.autor, 'bruno');
});


test('el mismo objeto coincide en singular y plural aunque cambien sus adjetivos', () => {
  for (const [singular, plural] of [
    ['Llave roja', 'Llaves azules'],
    ['Mochila grande', 'Mochilas pequeñas'],
    ['Lápiz negro', 'Lápices blancos'],
    ['Reloj gris', 'Relojes verdes'],
    ['Celular oscuro', 'Celulares blancos'],
    ['Juego de llaves', 'Juegos de llaves'],
  ]) {
    const perdido = { ...aviso, titulo: singular };
    const encontrado = { ...candidata, titulo: plural };
    assert.deepEqual(buscarCoincidencias(perdido, [encontrado]), [encontrado], singular);
    assert.deepEqual(buscarCoincidencias({ ...perdido, titulo: plural }, [{ ...encontrado, titulo: singular }]),
      [{ ...encontrado, titulo: singular }], plural);
  }
});

test('los adjetivos plurales delante del objeto no crean coincidencias entre objetos distintos', () => {
  const perdida = { ...aviso, titulo: 'Pequeñas mochilas azules' };
  const distinto = { ...candidata, titulo: 'Pequeñas calculadoras azules' };
  const mismo = { ...candidata, titulo: 'Grande mochila roja' };
  assert.deepEqual(buscarCoincidencias(perdida, [distinto, mismo]), [mismo]);
});

test('las coincidencias plurales conservan permisos, tipo opuesto y orden del catálogo', () => {
  const primero = { ...candidata, id: 'primero', titulo: 'Mochilas rojas' };
  const segundo = { ...candidata, id: 'segundo', titulo: 'Mochila verde' };
  const alternativas = [
    primero, { ...primero, autor: aviso.autor }, { ...primero, tipo: aviso.tipo },
    { ...primero, visible: false }, { ...primero, estado: 'recuperado' }, segundo,
  ];
  assert.deepEqual(buscarCoincidencias(aviso, alternativas), [primero, segundo]);
});
