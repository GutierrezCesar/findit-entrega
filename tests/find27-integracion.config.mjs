import { defineConfig } from '@playwright/test';
import { loadEnv } from 'vite';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { esSupabaseLocal } from './supabase-local.mjs';

const baseURL = 'http://127.0.0.1:4218';
const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const localEnvFile = join(projectRoot, '.env.test.local');
const localKeys = [
  'FINDIT_LOCAL_SUPABASE_URL', 'FINDIT_LOCAL_SUPABASE_PUBLISHABLE_KEY',
  'FINDIT_LOCAL_TEST_EMAIL_A', 'FINDIT_LOCAL_TEST_PASSWORD_A',
  'FINDIT_LOCAL_TEST_EMAIL_B', 'FINDIT_LOCAL_TEST_PASSWORD_B',
];
let localEnvText;
try {
  localEnvText = readFileSync(localEnvFile, 'utf8');
} catch {
  throw new Error('FIND-36 requiere configurar .env.test.local para Supabase local.');
}

for (const key of localKeys) {
  if (!new RegExp(`^\\s*(?:export\\s+)?${key}\\s*=`, 'm').test(localEnvText)) {
    throw new Error('Falta configurar ' + key + ' en .env.test.local');
  }
  delete process.env[key];
}

// Ignore inherited generic/remote settings. Only the explicit local test configuration is used.
delete process.env.VITE_SUPABASE_URL;
delete process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
for (const key of [
  'VITE_SUPABASE_ANON_KEY', 'SUPABASE_URL', 'SUPABASE_ANON_KEY',
  'SUPABASE_PUBLISHABLE_KEY', 'SUPABASE_SECRET_KEY', 'SUPABASE_SERVICE_ROLE_KEY',
  'SUPABASE_ACCESS_TOKEN', 'SUPABASE_DB_PASSWORD',
  'FINDIT_TEST_URL', 'FINDIT_TEST_PUBLIC_KEY', 'FINDIT_TEST_AUTH_ADMIN_KEY',
]) {
  delete process.env[key];
}
for (const letra of ['A', 'B']) {
  delete process.env['FINDIT_TEST_EMAIL_' + letra];
  delete process.env['FINDIT_TEST_PASSWORD_' + letra];
}

const localEnv = loadEnv('test', projectRoot, 'FINDIT_LOCAL_');
for (const key of localKeys) {
  if (!localEnv[key]) throw new Error('Falta configurar ' + key + ' en .env.test.local');
}

let supabaseUrl;
try {
  supabaseUrl = new URL(localEnv.FINDIT_LOCAL_SUPABASE_URL);
} catch {
  throw new Error('FIND-36 requiere una URL válida de Supabase local.');
}
// Una sola definición de hosts aceptados (`localhost`, `127.0.0.1`, `::1`) en
// `supabase-local.mjs`. FIND-32 importa esta configuración y hereda la misma
// validación sin repetirla.
if (!esSupabaseLocal(supabaseUrl)) {
  throw new Error('FIND-36 bloquea Supabase si la URL no es HTTP loopback sin credenciales ni ruta.');
}

process.env.VITE_SUPABASE_URL = supabaseUrl.origin;
process.env.VITE_SUPABASE_PUBLISHABLE_KEY = localEnv.FINDIT_LOCAL_SUPABASE_PUBLISHABLE_KEY;
for (const letra of ['A', 'B']) {
  process.env['FINDIT_TEST_EMAIL_' + letra] = localEnv['FINDIT_LOCAL_TEST_EMAIL_' + letra];
  process.env['FINDIT_TEST_PASSWORD_' + letra] = localEnv['FINDIT_LOCAL_TEST_PASSWORD_' + letra];
}
if (process.env.FINDIT_TEST_EMAIL_A === process.env.FINDIT_TEST_EMAIL_B) {
  throw new Error('Se requieren dos estudiantes de prueba distintos.');
}

// La configuración solo valida y exporta variables: no escribe en Supabase.
// La preparación de cuentas y del fixture ocurre en `globalSetup`, que Playwright
// ejecuta únicamente al correr pruebas (no al importar ni al listar con --list).
export default defineConfig({
  testDir: '.', testMatch: 'find27-integracion.spec.mjs', workers: 1,
  timeout: 90_000,
  globalSetup: './find36-setup-integracion.mjs',
  use: { baseURL, trace: 'off', video: 'off' },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4218 --strictPort',
    url: baseURL, cwd: projectRoot,
    reuseExistingServer: false,
  },
});
