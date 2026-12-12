import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

// FIND-36: preparación explícita de las suites que usan Supabase local.
// Playwright ejecuta este setup solo al correr pruebas, nunca al importar la
// configuración ni al listar (`--list`). Cada script verifica la instancia local
// antes de escribir y es idempotente.

function ejecutar(script) {
  const path = resolve(import.meta.dirname, '..', 'supabase', 'tests', script);
  const result = spawnSync(process.execPath, [path], { stdio: 'inherit', env: process.env });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`La preparación de FIND-36 falló en ${script} (código ${result.status ?? 'desconocido'}).`);
  }
}

export default function prepararIntegracion() {
  ejecutar('find36_cuentas.mjs');
  ejecutar('find36_reporte_privado.mjs');
}
