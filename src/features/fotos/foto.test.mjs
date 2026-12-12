import {test} from 'node:test';
import assert from 'node:assert/strict';
import {elegirFoto, adjuntarFoto} from './foto.mjs';
const limites={maxBytes:100, tipos:['image/jpeg']};
const jpg={type:'image/jpeg',size:80};
test('cero, una, dos, tipo incorrecto y tamaño excesivo',()=>{
  assert.equal(elegirFoto([],limites),null);
  assert.equal(elegirFoto([jpg],limites),jpg);
  for(const archivos of [[jpg,jpg],[{...jpg,type:'text/html'}],[{...jpg,size:101}]]) assert.throws(()=>elegirFoto(archivos,limites));
});
test('un fallo permite reintentar sobre el mismo reporte guardado',async()=>{
  const intentos=[];
  const subir=async id=>{intentos.push(id); if(intentos.length===1)throw Error('Desconexión');return id;};
  await assert.rejects(adjuntarFoto('r1',[jpg],limites,subir));
  assert.equal(await adjuntarFoto('r1',[jpg],limites,subir),'r1');
  assert.deepEqual(intentos,['r1','r1']);
  await assert.rejects(adjuntarFoto('',[jpg],limites,subir));
});
