import assert from 'node:assert/strict';
import test from 'node:test';
import { HOSTS_LOCALES, esSupabaseLocal } from './supabase-local.mjs';

test('acepta los mismos hosts loopback en FIND-27, FIND-32 y FIND-36', () => {
  assert.deepEqual(HOSTS_LOCALES, ['localhost', '127.0.0.1', '::1']);
  for (const host of ['localhost', '127.0.0.1', '[::1]']) {
    assert.equal(esSupabaseLocal(`http://${host}:54321`), true, host);
    assert.equal(esSupabaseLocal(new URL(`http://${host}:54321/`)), true, host);
  }
});

test('rechaza URLs que no son el Supabase local del checkout', () => {
  for (const value of [
    'https://127.0.0.1:54321',
    'http://supabase.example.com:54321',
    'http://user:clave@127.0.0.1:54321',
    'http://127.0.0.1:54321/api',
    'http://127.0.0.1:54321/?remote=1',
    'http://127.0.0.1:54321/#fragmento',
    'no-es-una-url',
  ]) {
    assert.equal(esSupabaseLocal(value), false, value);
  }
});
