import assert from 'node:assert/strict';
import { test } from 'node:test';
import { limitesFoto, elegirFoto } from './foto.mjs';
import { crearServicio } from '../reportes/servidor.mjs';

test('una foto opcional JPEG o PNG admite exactamente 5 MiB', () => {
  assert.equal(elegirFoto([], limitesFoto), null);
  for (const type of ['image/png', 'image/jpeg']) {
    const file = { type, size: 5 * 1024 * 1024 };
    assert.equal(elegirFoto([file], limitesFoto), file);
    for (const invalid of [[file, file], [{ ...file, size: 0 }], [{ ...file, size: file.size + 1 }], [{ ...file, type: 'image/svg+xml' }]]) {
      assert.throws(() => elegirFoto(invalid, limitesFoto));
    }
  }
});

test('si se pierde la respuesta de asociación, reintenta con el mismo ID y sin sobrescribir', async () => {
  const paths = [], calls = [];
  let linked = false;
  const client = {
    storage: { from(bucket) {
      assert.equal(bucket, 'report-photos');
      return { upload: async (path, file, options) => {
        paths.push(path);
        assert.equal(options.upsert, false);
        assert.equal(options.headers.Authorization, 'Bearer prueba');
        return { error: null };
      } };
    } },
    rpc(name, args) {
      assert.equal(name, 'findit_attach_photo');
      calls.push(args.p_report);
      const error = linked ? null : { message: 'Error de red' };
      linked = true;
      return { setHeader: () => ({ error, data: error ? null : 'r1/photo' }) };
    },
  };
  const service = crearServicio(client, { userId: 'A', token: 'prueba', vigente: () => true });
  const upload = { uploaded: false };
  const file = { type: 'image/png', size: 20 };
  await assert.rejects(service.adjuntarFoto('r1', file, upload));
  assert.equal(await service.adjuntarFoto('r1', file, upload), 'r1/photo');
  assert.deepEqual(paths, ['r1/photo']);
  assert.deepEqual(calls, ['r1','r1']);
});
