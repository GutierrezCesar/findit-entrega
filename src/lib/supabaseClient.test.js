import test from 'node:test'
import assert from 'node:assert/strict'
import { clienteConfigurado } from './supabaseClient.js'
import { clienteConfigurado as clienteDeReportes } from '../features/reportes/servidor.mjs'

test('el catálogo y los reportes comparten una sola instancia del cliente', () => {
  const env = { VITE_SUPABASE_URL: 'http://localhost:54321', VITE_SUPABASE_PUBLISHABLE_KEY: 'public-test-key' }
  assert.equal(clienteConfigurado, clienteDeReportes)
  assert.strictEqual(clienteConfigurado(env), clienteDeReportes(env))
})

test('ambas variables vacías permiten la demo y una configuración parcial se informa', () => {
  assert.equal(clienteConfigurado({}), null)
  for (const env of [{ VITE_SUPABASE_URL: 'http://localhost:54321' }, { VITE_SUPABASE_PUBLISHABLE_KEY: 'public-test-key' }]) {
    assert.throws(() => clienteConfigurado(env), /configuración pública/)
  }
})
