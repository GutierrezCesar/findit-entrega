import assert from 'node:assert/strict';
import {
  assertLoopback, crearSql, parseEnvFile, verificarInstanciaLocal,
} from './find36_instancia.mjs';

// FIND-36: prepara las dos cuentas estudiantiles locales que usa
// `npm run test:find27:integracion`, sin guardar claves ni contraseñas en el repo.
// Solo opera contra la instancia Supabase local descartable de este checkout y sigue
// el flujo de FIND-26: allowlist privada, registro por Auth y confirmación del correo.
//
// La instancia se verifica (proyecto, workdir, puerto y red) antes de la primera
// escritura. Si Docker, la configuración o los contenedores no coinciden, el script
// falla sin tocar Auth ni la allowlist.

const env = parseEnvFile();
assert.ok(env.FINDIT_LOCAL_SUPABASE_URL, 'Falta FINDIT_LOCAL_SUPABASE_URL en .env.test.local');
assert.ok(env.FINDIT_LOCAL_SUPABASE_PUBLISHABLE_KEY, 'Falta FINDIT_LOCAL_SUPABASE_PUBLISHABLE_KEY en .env.test.local');
const supabaseUrl = new URL(env.FINDIT_LOCAL_SUPABASE_URL);
assertLoopback(supabaseUrl);
const apiKey = env.FINDIT_LOCAL_SUPABASE_PUBLISHABLE_KEY;
const instancia = await verificarInstanciaLocal(supabaseUrl, apiKey);
const sql = crearSql(instancia.db, instancia.dockerEndpoint);

console.log(`Instancia local verificada: proyecto=${instancia.projectId} puerto=${instancia.apiPort} ` +
  `kong=${instancia.kong} db=${instancia.db} red=${instancia.network}.`);

async function authRequest(path, body) {
  const response = await fetch(new URL(path, supabaseUrl), {
    method: 'POST',
    headers: { apikey: apiKey, 'Content-Type': 'application/json' },
    redirect: 'error',
    body: JSON.stringify(body),
  });
  const value = response.headers.get('content-type')?.includes('application/json')
    ? await response.json() : null;
  return { ok: response.ok, status: response.status, value };
}

function describe(result) {
  return `HTTP ${result.status} ${result.value?.error_code ?? result.value?.code ?? ''}`.trim();
}

function userIdByEmail(email) {
  return sql(`select id from auth.users where lower(email) = lower('${email}') limit 1;`) || null;
}

async function ensureAccount(label, email, password, fullName, studentCode) {
  assert.match(email, /^[^'"\\\s]+@[^'"\\\s]+$/, 'Correo de prueba inválido en .env.test.local');
  sql(`insert into findit_private.registration_email_allowlist (email)
    values (lower(btrim('${email}')))
    on conflict (email) do nothing;`);

  let id = userIdByEmail(email);
  if (!id) {
    // Registro público real de FIND-26; el trigger valida allowlist, nombre y código.
    const signup = await authRequest('/auth/v1/signup', {
      email,
      password,
      data: { full_name: fullName, student_code: studentCode },
    });
    assert.ok(signup.ok, `No se pudo registrar la cuenta de prueba (${describe(signup)})`);
    id = userIdByEmail(email);
    assert.ok(id, 'El registro no creó la cuenta de Auth esperada');
  }

  // La confirmación activa el perfil STUDENT/PENDING_EMAIL mediante el trigger de FIND-26.
  sql(`update auth.users set email_confirmed_at = now()
    where id = '${id}' and email_confirmed_at is null;`);
  const profile = sql(`select role || '/' || access_status from public.profiles where id = '${id}';`);
  assert.equal(profile, 'STUDENT/ACTIVE', `Perfil inesperado en la cuenta ${label}: ${profile}`);

  const session = await authRequest('/auth/v1/token?grant_type=password', { email, password });
  assert.ok(session.ok && session.value?.access_token,
    `La cuenta ${label} no puede iniciar sesión (${describe(session)}). ` +
    'Si ya existía con otra contraseña, actualiza .env.test.local o recrea la base local.');
  return id;
}

const accounts = [
  ['A', env.FINDIT_LOCAL_TEST_EMAIL_A, env.FINDIT_LOCAL_TEST_PASSWORD_A, 'Estudiante A FIND-36', '990000001'],
  ['B', env.FINDIT_LOCAL_TEST_EMAIL_B, env.FINDIT_LOCAL_TEST_PASSWORD_B, 'Estudiante B FIND-36', '990000002'],
];

for (const [label, email, password, fullName, studentCode] of accounts) {
  assert.ok(email && password, `Falta configurar la cuenta ${label} en .env.test.local`);
  const id = await ensureAccount(label, email, password, fullName, studentCode);
  console.log(`Cuenta ${label} lista (${id}): STUDENT/ACTIVE, inicio de sesión verificado.`);
}
console.log('Ejecuta `npm run test:find27:integracion` para la suite de integración.');
