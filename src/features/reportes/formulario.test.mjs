import test from 'node:test';
import assert from 'node:assert/strict';
import {crearEnvio} from './formulario.mjs';
const base = {tipo:'perdido', titulo:'Cuaderno', descripcion:'Tapa azul', fecha:'2026-12-05'};
test('pérdida y hallazgo, identidad de sesión, inválidos y doble pulsación', async () => {
  const filas = [];
  const enviar = crearEnvio(async dato => { filas.push(dato); return dato; });
  await Promise.all([enviar(base,'estudiante-a'), enviar(base,'estudiante-a')]);
  await enviar({...base,tipo:'encontrado',autor:'otro',estado:'aprobado'},'estudiante-a');
  for (const campo of Object.keys(base)) await assert.rejects(enviar({...base,[campo]:' '},'estudiante-a'));
  await assert.rejects(enviar(base,''));
  await assert.rejects(enviar({...base,fecha:'2026-02-31'},'estudiante-a'));
  assert.deepEqual(filas.map(f=>[f.tipo,f.autor,f.estado]), [['perdido','estudiante-a','publicado'],['encontrado','estudiante-a','publicado']]);
});
test('permite reintentar después de un fallo', async () => {
  let intentos=0;
  const enviar=crearEnvio(async r=>{ if(++intentos===1) throw Error('Sin conexión'); return r; });
  await assert.rejects(enviar(base,'a'));
  assert.equal((await enviar(base,'a')).titulo, 'Cuaderno');
});
