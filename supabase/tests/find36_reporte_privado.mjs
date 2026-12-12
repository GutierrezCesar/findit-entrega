import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import {
  assertLoopback, crearSql, parseEnvFile, verificarInstanciaLocal,
} from './find36_instancia.mjs';

// FIND-36: prepara el aviso privado que necesitan las dos pruebas RLS de
// `npm run test:find27:integracion`. El aviso se crea directamente en una
// transacción con `catalog_visible = false`, de modo que nunca queda visible en
// el catálogo ni siquiera por un instante. No cambia políticas RLS, migraciones
// ni reglas de negocio: solo escribe el fixture exacto de A.

export const REPORTE_PRIVADO_TITULO = 'FIND-36 aviso privado de prueba';
export const REPORTE_PRIVADO_DESCRIPCION = 'Aviso ficticio de FIND-36 para comprobar el historial privado.';
export const REPORTE_PRIVADO_TIPO = 'LOST';

async function requestJson(baseUrl, apiKey, path, { method = 'GET', token, body } = {}) {
  const headers = { apikey: apiKey };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(new URL(path, baseUrl), {
    method,
    headers,
    redirect: 'error',
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  let value = null;
  try { value = text ? JSON.parse(text) : null; } catch { value = text; }
  return { ok: response.ok, status: response.status, value };
}

async function iniciarSesion(baseUrl, apiKey, email, password) {
  const session = await requestJson(baseUrl, apiKey, '/auth/v1/token?grant_type=password', {
    method: 'POST',
    body: { email, password },
  });
  assert.ok(session.ok && session.value?.access_token,
    `La cuenta de prueba no puede iniciar sesión (HTTP ${session.status} ${session.value?.error_code ?? ''}). `.trim());
  return session.value.access_token;
}

/**
 * Asegura un reporte PUBLISHED de A que no aparece en `findit_catalog`.
 *
 * Condiciones de privacidad (FIND-22/FIND-23/FIND-28):
 * - `status = 'PUBLISHED'` y `recovered_at IS NULL` (CHECK del esquema).
 * - `catalog_visible = false`: lo excluye de `findit_catalog` y de la rama
 *   pública de `findit_report_detail`.
 * - `user_id = A`: `own_reports_read` permite que A lo lea; B no es dueño y la
 *   fila no es pública, así que RLS y la RPC de detalle se lo niegan.
 *
 * Seguridad del fixture:
 * - La instancia local (proyecto, workdir, puerto y red) se verifica antes de
 *   cualquier escritura.
 * - La creación/normalización ocurre en una sola transacción con un advisory
 *   lock por dueño. El INSERT ya nace con `catalog_visible = false`.
 * - La identidad exige dueño + tipo + título + descripción exactos. Nunca toca
 *   avisos recuperados ni reportes ajenos; si encuentra ambigüedad o un fixture
 *   recuperado, falla sin modificar nada.
 * - Es idempotente: reutiliza el fixture correcto y no crea duplicados.
 */
export async function asegurarReportePrivado({ supabaseUrl, apiKey, email, password }) {
  const baseUrl = new URL(supabaseUrl);
  assertLoopback(baseUrl);
  assert.ok(apiKey, 'Falta la clave pública local');
  assert.match(email, /^[^'"\\\s]+@[^'"\\\s]+$/, 'Correo de prueba inválido');

  const instancia = await verificarInstanciaLocal(baseUrl, apiKey);
  const sql = crearSql(instancia.db, instancia.dockerEndpoint);
  const userId = sql(`select id from auth.users where lower(email) = lower('${email}') limit 1;`);
  assert.ok(userId, 'La cuenta A no existe. Ejecuta `node supabase/tests/find36_cuentas.mjs`.');
  assert.match(userId, /^[0-9a-f-]{36}$/i, 'La cuenta A no devolvió un identificador válido.');

  // Verifica el acceso de A antes de escribir; si no puede entrar, no hay fixture.
  const token = await iniciarSesion(baseUrl, apiKey, email, password);

  const identidad = `user_id = '${userId}' and report_type = '${REPORTE_PRIVADO_TIPO}' ` +
    `and title = '${REPORTE_PRIVADO_TITULO}' and public_description = '${REPORTE_PRIVADO_DESCRIPCION}'`;
  const reportId = sql(`begin;
select pg_advisory_xact_lock(hashtext('findit:find36:reporte-privado:${userId}')::bigint);
do $$
declare
  v_id uuid;
  v_count integer;
  v_status text;
  v_recovered timestamptz;
  v_visible boolean;
begin
  select count(*) into v_count from public.reports where ${identidad};
  if v_count > 1 then
    raise exception 'Hay % avisos con la identidad del fixture FIND-36; limpia la base local.', v_count;
  end if;
  if v_count = 1 then
    select id, status, recovered_at, catalog_visible into v_id, v_status, v_recovered, v_visible
      from public.reports where ${identidad};
    if v_status = 'RECOVERED' or v_recovered is not null then
      raise exception 'El fixture FIND-36 está recuperado y no se modifica. Recrea la base local.';
    end if;
    if v_status <> 'PUBLISHED' then
      raise exception 'El fixture FIND-36 tiene un estado inesperado: %.', v_status;
    end if;
    if v_visible is distinct from false then
      update public.reports set catalog_visible = false, updated_at = now() where id = v_id;
    end if;
  else
    insert into public.reports (user_id, report_type, title, public_description, incident_date, status, catalog_visible)
    values ('${userId}', '${REPORTE_PRIVADO_TIPO}', '${REPORTE_PRIVADO_TITULO}',
      '${REPORTE_PRIVADO_DESCRIPCION}', current_date, 'PUBLISHED', false)
    returning id into v_id;
  end if;
end $$;
select id from public.reports where ${identidad};
commit;`);
  assert.match(reportId, /^[0-9a-f-]{36}$/i, 'La preparación del fixture no devolvió un identificador válido.');

  const estado = sql(`select status, recovered_at is null, catalog_visible
    from public.reports where id = '${reportId}';`);
  assert.equal(estado, 'PUBLISHED|t|f',
    'El fixture debe quedar PUBLISHED, sin recuperación y fuera del catálogo.');

  const propio = await requestJson(baseUrl, apiKey,
    `/rest/v1/reports?select=id,user_id,status&id=eq.${reportId}`, { token });
  assert.ok(propio.ok, `A no puede consultar su propio aviso privado (HTTP ${propio.status}).`);
  assert.deepEqual(propio.value, [{ id: reportId, user_id: userId, status: 'PUBLISHED' }],
    'A debe leer su propio aviso privado con el estado PUBLISHED.');

  const detalle = await requestJson(baseUrl, apiKey, '/rest/v1/rpc/findit_report_detail', {
    method: 'POST', token, body: { p_report: reportId },
  });
  assert.ok(detalle.ok && Array.isArray(detalle.value) && detalle.value.length === 1,
    'A debe abrir el detalle de su propio aviso privado.');

  const catalogo = await requestJson(baseUrl, apiKey, '/rest/v1/rpc/findit_catalog', {
    method: 'POST', token, body: {},
  });
  assert.ok(catalogo.ok && Array.isArray(catalogo.value), `No se pudo leer el catálogo (HTTP ${catalogo.status}).`);
  assert.ok(!catalogo.value.some(report => report.id === reportId),
    'El aviso privado no debe aparecer en findit_catalog.');

  return { id: reportId, userId };
}

const executedDirectly = process.argv[1] && resolve(process.argv[1]) === import.meta.filename;
if (executedDirectly) {
  const env = parseEnvFile();
  const result = await asegurarReportePrivado({
    supabaseUrl: env.FINDIT_LOCAL_SUPABASE_URL,
    apiKey: env.FINDIT_LOCAL_SUPABASE_PUBLISHABLE_KEY,
    email: env.FINDIT_LOCAL_TEST_EMAIL_A,
    password: env.FINDIT_LOCAL_TEST_PASSWORD_A,
  });
  console.log(`Aviso privado de FIND-36 listo (${result.id}) para A (${result.userId}): PUBLISHED, fuera del catálogo y con lectura propia verificada.`);
}
