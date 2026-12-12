import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

// FIND-32 usa las cuentas locales A/B, pero no necesita el aviso privado de
// FIND-36. Se separa de la preparación de la suite de integración para no crear
// fixtures que esta suite no consume.

function ejecutar(script) {
  const path = resolve(import.meta.dirname, '..', 'supabase', 'tests', script);
  const result = spawnSync(process.execPath, [path], { stdio: 'inherit', env: process.env });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`La preparación de FIND-32 falló en ${script} (código ${result.status ?? 'desconocido'}).`);
  }
}

export default function prepararFind32() {
  ejecutar('find36_cuentas.mjs');
}
