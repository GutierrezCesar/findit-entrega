import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';

const container = process.argv[2];
assert.match(container ?? '', /^supabase_db_[a-z0-9_-]+$/i, 'Use a disposable local Supabase container');
const url = new URL(process.env.FINDIT_TEST_URL ?? 'http://127.0.0.1:54321');
assert.equal(url.protocol, 'http:');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(url.hostname), 'Use local Supabase only');
assert.equal(url.pathname, '/');
assert.equal(url.username + url.password + url.search + url.hash, '');
const apiKey = process.env.FINDIT_TEST_PUBLIC_KEY;
const adminKey = process.env.FINDIT_TEST_AUTH_ADMIN_KEY;
assert.ok(apiKey && adminKey, 'Set the public and Auth admin keys from the local stack');

async function request(path, { token, method = 'GET', body, contentType = 'application/json', admin = false } = {}) {
  const key = admin ? adminKey : apiKey;
  const headers = { apikey: key };
  if (token) headers.Authorization = `Bearer ${token}`;
  // Legacy local service JWTs also require the Authorization header.
  if (admin && key.split('.').length === 3) headers.Authorization = `Bearer ${key}`;
  if (body !== undefined) headers['Content-Type'] = contentType;
  const response = await fetch(new URL(path, url), {
    method,
    headers,
    redirect: 'error',
    body: body === undefined || contentType !== 'application/json' ? body : JSON.stringify(body),
  });
  const value = response.headers.get('content-type')?.includes('application/json')
    ? await response.json() : null;
  return { ok: response.ok, status: response.status, value };
}

function success(result, action) {
  assert.ok(result.ok, `${action} failed (HTTP ${result.status})`);
  return result.value;
}

function denied(result, action, storage = false) {
  const statuses = storage ? [400, 401, 403, 404] : [401, 403];
  assert.ok(!result.ok && statuses.includes(result.status), `${action} did not deny access (HTTP ${result.status})`);
}

function sql(statement) {
  const result = spawnSync('docker', ['exec', '-i', container, 'psql', '-XqAt',
    '-v', 'ON_ERROR_STOP=1', '-U', 'postgres', '-d', 'postgres'],
  { input: statement, encoding: 'utf8' });
  assert.equal(result.status, 0, result.error?.message ?? result.stderr);
}

sql(`do $$
begin
    assert exists (
        select 1 from pg_roles where rolname = 'findit_access_executor'
            and not (rolcanlogin or rolsuper or rolbypassrls or rolcreaterole or rolcreatedb or rolinherit)
    );
    assert not pg_has_role('authenticated', 'findit_access_executor', 'MEMBER');
    assert not pg_has_role('anon', 'findit_access_executor', 'MEMBER');
    assert not pg_has_role('service_role', 'findit_access_executor', 'MEMBER');
    assert not has_schema_privilege('findit_access_executor', 'public', 'CREATE');
    assert not has_schema_privilege('findit_access_executor', 'findit_private', 'CREATE');
    assert not has_schema_privilege('authenticated', 'findit_private', 'USAGE');
    assert not has_schema_privilege('findit_access_executor', 'auth', 'USAGE');
    assert has_function_privilege('findit_access_executor', 'findit_private.request_user_id()', 'EXECUTE');
    assert not has_function_privilege('authenticated', 'findit_private.request_user_id()', 'EXECUTE');
    assert not has_function_privilege('anon', 'findit_private.request_user_id()', 'EXECUTE');
    assert not has_function_privilege('service_role', 'findit_private.request_user_id()', 'EXECUTE');
    assert not (select prosecdef from pg_proc where oid = 'findit_private.request_user_id()'::regprocedure);
    assert not exists (
        select 1 from pg_proc p
        where (p.proowner = 'findit_access_executor'::regrole or p.oid in (
            'findit_private.reserve_delivery(uuid,uuid,uuid,uuid)'::regprocedure,
            'findit_private.confirm_delivery(uuid,uuid,text)'::regprocedure
        )) and p.prosrc ~* 'auth[.]uid[[:space:]]*[(]'
    );
    assert not has_function_privilege('authenticated',
        'findit_private.confirm_delivery(uuid,uuid,text)', 'EXECUTE');
    assert not has_function_privilege('anon', 'public.findit_confirm_delivery(uuid,uuid,text)', 'EXECUTE');
    assert not has_column_privilege('authenticated', 'public.profiles', 'role', 'UPDATE');
    assert not has_column_privilege('authenticated', 'public.reports', 'user_id', 'UPDATE');
    assert not has_table_privilege('authenticated', 'public.delivery_confirmations', 'INSERT');
    assert not has_column_privilege('findit_access_executor', 'public.profiles', 'role', 'UPDATE');
    assert not has_column_privilege('findit_access_executor', 'public.reports', 'user_id', 'UPDATE');
    assert not has_column_privilege('findit_access_executor', 'public.messages', 'content', 'SELECT');
    assert not has_column_privilege('findit_access_executor', 'public.incidents', 'status', 'UPDATE');
    assert not exists (
        select 1 from pg_proc p
        join pg_namespace n on n.oid = p.pronamespace
        join pg_roles owner on owner.oid = p.proowner
        where n.nspname = 'public' and left(p.proname, 7) = 'findit_'
            and (not p.prosecdef or owner.rolname <> case when p.oid in (
                    'public.findit_current_profile()'::regprocedure,
                    'public.findit_current_account_status()'::regprocedure,
                    'public.findit_registration_domain()'::regprocedure
                ) then 'postgres' else 'findit_access_executor' end
                or not coalesce('search_path=""' = any(p.proconfig), false)
                or has_function_privilege('anon', p.oid, 'EXECUTE') <> (p.oid = 'public.findit_registration_domain()'::regprocedure)
                or has_function_privilege('service_role', p.oid, 'EXECUTE')
                or has_function_privilege('authenticated', p.oid, 'EXECUTE') <>
                    (p.oid not in ('public.findit_reserve_delivery(uuid,uuid,uuid,uuid)'::regprocedure,
                      'public.findit_confirm_delivery(uuid,uuid,text)'::regprocedure)))
    );
end;
$$;`);

sql(`begin;
set local role findit_access_executor;
do $$
begin
    perform set_config('request.jwt.claim.sub', '', true);
    perform set_config('request.jwt.claims', '', true);
    assert findit_private.request_user_id() is null;
    perform set_config('request.jwt.claims', '{"sub":"a0000000-0000-4000-8000-000000000001"}', true);
    assert findit_private.request_user_id() = 'a0000000-0000-4000-8000-000000000001'::uuid;
    perform set_config('request.jwt.claim.sub', 'a0000000-0000-4000-8000-000000000002', true);
    assert findit_private.request_user_id() = 'a0000000-0000-4000-8000-000000000002'::uuid;
end;
$$;
rollback;`);

const run = randomBytes(8).toString('hex');
const accounts = {};
const labels = ['a', 'b', 'outsider', 'committee', 'suspended'];
const emails = labels.map((label) => `find23-${run}-${label}@example.invalid`);
sql(`insert into findit_private.registration_email_allowlist (email)
  values ${emails.map((email) => `('${email}')`).join(', ')};`);

for (const marker of ['missing', 'false']) {
  const email = `find23-${run}-unlisted-${marker}@example.invalid`;
  const name = `FIND-26 blocked ${run} ${marker}`;
  const data = marker === 'missing'
    ? { full_name: name, student_code: '777777771' }
    : { findit_registration: false, full_name: name, student_code: '777777772' };
  const rejected = await request('/auth/v1/signup', {
    method: 'POST', body: { email, password: randomBytes(24).toString('base64url'), data },
  });
  assert.ok(!rejected.ok, `Public signup accepted unlisted email with ${marker} marker`);
  sql(`do $$ begin
    assert not exists (select 1 from auth.users where email = '${email}');
    assert not exists (select 1 from public.profiles where full_name = '${name}');
  end $$;`);
}

const codes = new Set();
for (const label of labels) {
  const email = `find23-${run}-${label}@example.invalid`;
  let studentCode;
  do { studentCode = String(100000000 + (randomBytes(4).readUInt32BE(0) % 900000000)) } while (codes.has(studentCode));
  codes.add(studentCode);
  const password = randomBytes(24).toString('base64url');
  const user = success(await request('/auth/v1/admin/users', {
    admin: true, method: 'POST', body: {
      email, password, email_confirm: false,
      user_metadata: { full_name: `FIND-23 ${label}`, student_code: studentCode },
    },
  }), 'Create local Auth user');
  assert.match(user.id, /^[0-9a-f-]{36}$/i);
  sql(`update auth.users set email_confirmed_at = now() where id = '${user.id}' and email_confirmed_at is null;`);
  const role = label === 'committee' ? 'ADMIN' : 'STUDENT';
  const state = label === 'suspended' ? 'SUSPENDED' : 'ACTIVE';
  sql(`update public.profiles set role = '${role}', access_status = '${state}' where id = '${user.id}';`);
  const session = success(await request('/auth/v1/token?grant_type=password', {
    method: 'POST', body: { email, password },
  }), 'Sign in locally');
  assert.ok(session.access_token);
  accounts[label] = { id: user.id, token: session.access_token };
}
const { a, b, outsider, committee, suspended } = accounts;
const rpc = (name, body, user) => request(`/rest/v1/rpc/findit_${name}`, {
  method: 'POST', body, token: user?.token,
});
const read = (path, user) => request(`/rest/v1/${path}`, { token: user?.token });
const patch = (path, body, user) => request(`/rest/v1/${path}`, {
  method: 'PATCH', body, token: user.token,
});
const publish = {
  p_type: 'LOST', p_title: 'Mochila ficticia', p_description: 'Lugar: aula ficticia',
  p_date: '2026-12-07',
};

denied(await rpc('publish', publish), 'Anonymous publish');
denied(await rpc('publish', publish, suspended), 'Suspended publish');
denied(await request('/rest/v1/reports', {
  method: 'POST', token: a.token, body: {
    user_id: a.id, report_type: publish.p_type, title: publish.p_title,
    public_description: publish.p_description, incident_date: publish.p_date,
  },
}), 'Direct report insert');
const report = success(await rpc('publish', publish, a), 'Publish own report');
const restricted = success(await rpc('publish', publish, a), 'Publish report for restricted fixture');
assert.match(report, /^[0-9a-f-]{36}$/i);
assert.match(restricted, /^[0-9a-f-]{36}$/i);
sql(`update public.reports set catalog_visible = false where id = '${restricted}';`);
assert.equal(success(await read(`reports?select=id,user_id&id=eq.${report}`, a), 'Own history')[0].user_id, a.id);
assert.deepEqual(success(await read(`reports?select=id&id=eq.${restricted}`, b), 'Restricted report lookup'), []);
assert.deepEqual(success(await read(`reports?select=id,user_id&id=eq.${report}`, b), 'Direct PostgREST user_id read denied to another student'), []);
denied(await read(`reports?select=*&id=eq.${report}`, b), 'Direct PostgREST select * denied to another student');
const publicDetailFields = new Set(['id', 'report_type', 'title', 'description', 'incident_date', 'status', 'full_name', 'photo_path']);
denied(await rpc('report_detail', { p_report: report }), 'Anonymous detail');
const visibleDetail = success(await rpc('report_detail', { p_report: report }, b), 'RPC visible report detail');
assert.equal(visibleDetail.length, 1);
assert.equal(visibleDetail[0].id, report);
assert.equal(visibleDetail[0].status, 'PUBLISHED');
assert.equal(visibleDetail[0].full_name, 'FIND-23 a');
assert.ok(!('user_id' in visibleDetail[0] || 'student_code' in visibleDetail[0] || 'email' in visibleDetail[0]));
assert.ok(Object.keys(visibleDetail[0]).every(key => publicDetailFields.has(key)));
assert.equal(success(await rpc('report_detail', { p_report: restricted }, a), 'Owner restricted report detail').length, 1);
assert.deepEqual(success(await rpc('report_detail', { p_report: restricted }, b), 'RPC private report detail'), []);
assert.deepEqual(success(await rpc('report_detail', { p_report: 'ffffffff-ffff-4fff-8fff-ffffffffffff' }, b), 'RPC missing report detail'), []);
assert.deepEqual(success(await rpc('report_detail', { p_report: report }, suspended), 'Suspended requester detail'), []);
sql(`update public.profiles set access_status = 'SUSPENDED' where id = '${a.id}';`);
try {
  assert.deepEqual(success(await rpc('report_detail', { p_report: report }, b), 'Suspended-owner detail'), []);
  assert.ok(!success(await rpc('catalog', {}, b), 'Catalog without suspended owner').some((row) => row.id === report));
} finally {
  sql(`update public.profiles set access_status = 'ACTIVE' where id = '${a.id}';`);
}
const catalog = success(await rpc('catalog', {}, b), 'Catalog read');
assert.ok(catalog.some((row) => row.id === report));
assert.ok(!catalog.some((row) => row.id === restricted));
assert.ok(catalog.every((row) => !('user_id' in row || 'student_code' in row || 'email' in row)));
assert.equal(catalog.find((row) => row.id === report).full_name, 'FIND-23 a');
assert.equal(catalog.find((row) => row.id === report).status, 'PUBLISHED');
assert.ok(catalog.every((row) => Object.keys(row).every(key => publicDetailFields.has(key))));
console.log('FIND-28 catalog query: published visible report returned with public name/status; private report and non-public fields excluded.');
console.log('FIND-28 detail query: visible report returned via findit_report_detail without user_id; direct PostgREST select=id,user_id returned zero rows, select=* was rejected, and private, missing, and suspended-owner queries returned zero rows.');
assert.deepEqual(success(await rpc('catalog', {}, suspended), 'Suspended catalog'), []);
denied(await read('profiles?select=student_code', a), 'Read protected field');
for (const body of [{ role: 'ADMIN' }, { access_status: 'ACTIVE' }, { student_code: 'FAKE' }]) {
  denied(await patch(`profiles?id=eq.${a.id}`, body, a), 'Change protected profile field');
}
denied(await patch(`reports?id=eq.${report}`, { user_id: b.id }, a), 'Change report owner');
denied(await patch(`reports?id=eq.${report}`, { status: 'RECOVERED' }, a), 'Change recovery state directly');

const chat = success(await rpc('open_chat', { p_report: report }, b), 'Open chat');
denied(await rpc('open_chat', { p_report: restricted }, b), 'Open restricted chat');
denied(await rpc('send_message', { p_chat: chat, p_content: 'Mensaje ajeno' }, outsider), 'Send as nonparticipant');
success(await rpc('send_message', { p_chat: chat, p_content: 'Mensaje de prueba' }, b), 'Send own message');
const messages = `messages?select=id,sender_id,content&conversation_id=eq.${chat}`;
const sent = success(await read(messages, a), 'Read as participant');
assert.equal(sent.length, 1);
assert.equal(sent[0].sender_id, b.id);
for (const user of [outsider, committee, suspended]) {
  assert.deepEqual(success(await read(messages, user), 'Filter private chat'), []);
}
denied(await read(messages), 'Anonymous chat');

const storage = (bucket, path, user) => request(
  `/storage/v1/object/authenticated/${bucket}/${path}`, { token: user?.token },
);
const upload = (bucket, path, user, bytes) => request(`/storage/v1/object/${bucket}/${path}`, {
  token: user?.token, method: 'POST', body: bytes, contentType: 'image/png',
});
const image = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aR2sAAAAASUVORK5CYII=', 'base64');
const photo = `${restricted}/photo`;
denied(await upload('report-photos', photo, b, image), 'Upload to another author’s report', true);
success(await upload('report-photos', photo, a, image), 'Upload own photo');
success(await rpc('attach_photo', { p_report: restricted }, a), 'Link own photo');
success(await storage('report-photos', photo, a), 'Download own photo');
for (const user of [b, committee, suspended, undefined]) {
  denied(await storage('report-photos', photo, user), 'Direct restricted photo', true);
}
denied(await request(`/storage/v1/object/public/report-photos/${photo}`), 'Public route for restricted photo', true);
const visiblePhoto = `${report}/photo`;
success(await upload('report-photos', visiblePhoto, a, image), 'Upload catalog photo');
success(await rpc('attach_photo', { p_report: report }, a), 'Link catalog photo');
success(await storage('report-photos', visiblePhoto, b), 'Download catalog photo');

const reserve = { p_report: report, p_chat: chat, p_giver: b.id, p_receiver: a.id };
denied(await rpc('reserve_delivery', reserve, outsider), 'Nonparticipant reserve');
denied(await rpc('reserve_delivery', reserve, b), 'Reserva independiente denegada');
const delivered = { p_report: report, p_chat: chat, p_type: 'DELIVERED' };
for (const user of [a, outsider, committee, suspended, undefined]) {
  denied(await rpc('confirm_delivery_auto', delivered, user), 'Unauthorized confirmation');
}
assert.equal(success(await rpc('confirm_delivery_auto', delivered, b), 'Confirm delivery')[0].status, 'PUBLISHED');
const received = { ...delivered, p_type: 'RECEIVED' };
denied(await rpc('confirm_delivery', received, a), 'Confirmación antigua denegada incluso con reserva válida');
const recovered = success(await rpc('confirm_delivery_auto', received, a), 'Confirm reception')[0];
assert.equal(recovered.status, 'RECOVERED');
assert.ok(recovered.recovered_at);
assert.deepEqual(success(await rpc('confirm_delivery_auto', received, a), 'Retry confirmation')[0], recovered);

const reportMessage = { p_chat: chat, p_message: sent[0].id, p_description: 'Incidente ficticio', p_has_evidence: true };
denied(await rpc('report_message', reportMessage, outsider), 'Report a chat from outside');
const attempts = await Promise.all(Array.from({ length: 6 }, () => rpc('report_message', reportMessage, a)));
const ids = attempts.map(result => success(result, 'Envíos simultáneos'));
assert.equal(new Set(ids).size, 1, 'Los envíos simultáneos deben devolver un solo caso');
const incident = ids[0];
const lookupArgs = { p_chat: chat, p_message: sent[0].id };
const lookupReport = (args, user) => rpc('my_message_report', args, user);
assert.equal(success(await rpc('report_message', {
  ...reportMessage, p_description: 'Otro motivo tras recargar', p_has_evidence: false,
}, a), 'Reintentar tras recargar'), incident);
assert.deepEqual(success(await lookupReport(lookupArgs, a), 'Recuperar evidencia pendiente'),
  [{ id: incident, description: reportMessage.p_description, evidence_pending: true }]);
assert.deepEqual(success(await lookupReport(lookupArgs, b), 'El otro participante no ve el reporte'), []);
for (const user of [outsider, committee, suspended, undefined]) {
  denied(await lookupReport(lookupArgs, user), 'Consulta del reporte privado');
}
const resolution = { p_incident: incident, p_resolution: 'Atendido localmente' };
const premature = await rpc('resolve_incident', resolution, committee);
assert.equal(premature.value?.code, '55P03');
assert.equal(premature.value.message, 'Captura pendiente de carga');
const omit = (id, user) => rpc('omit_incident_evidence', { p_incident: id }, user);
for (const user of [b, outsider, committee, suspended, undefined]) {
  denied(await omit(incident, user), 'Renuncia a evidencia ajena');
}
sql(`do $$
begin
    assert (select count(*) from public.incidents where reported_by = '${a.id}'
        and message_id = '${sent[0].id}') = 1;
    assert exists (select 1 from public.incidents where id = '${incident}'
        and resolved_by is null and resolved_at is null and resolution is null);
end;
$$;`);
const evidence = `${incident}/capture`;
denied(await upload('incident-evidence', evidence, b, image), 'Upload someone else’s evidence', true);
success(await upload('incident-evidence', evidence, a, image), 'Upload incident evidence');
success(await omit(incident, a), 'La renuncia tardía conserva la captura recibida');
assert.deepEqual(success(await lookupReport(lookupArgs, a), 'Recuperar caso con evidencia enviada'),
  [{ id: incident, description: reportMessage.p_description, evidence_pending: false }]);
success(await storage('incident-evidence', evidence, a), 'Download evidence as reporter');
success(await storage('incident-evidence', evidence, committee), 'Download evidence as committee');
for (const user of [b, outsider, suspended, undefined]) {
  denied(await storage('incident-evidence', evidence, user), 'Direct private evidence', true);
}
assert.deepEqual(success(await rpc('committee_incidents', {}, b), 'Student cannot list incidents'), []);
const cases = success(await rpc('committee_incidents', {}, committee), 'Committee reads reported context');
const openIncident = cases.find((row) => row.id === incident);
assert.equal(openIncident?.resolved_at, null);
assert.equal(openIncident.resolution, null);
assert.ok(cases.every((row) => !('conversation_id' in row || 'message_id' in row)));
denied(await rpc('report_message', { p_chat: chat, p_message: sent[0].id, p_description: 'Mensaje propio' }, b),
  'Students can report only messages sent by another participant');
const contextArgs = { p_incident: incident };
success(await rpc('send_message', { p_chat: chat, p_content: 'Mensaje fuera del incidente' }, b), 'Second message');
assert.deepEqual(success(await rpc('incident_context', contextArgs, committee), 'Selected evidence only'),
  [{ report_title: publish.p_title, message_content: sent[0].content, sender_id: b.id }]);
for (const user of [a, b, outsider, suspended, undefined]) {
  denied(await rpc('incident_context', contextArgs, user), 'Private incident context');
}
sql(`update public.profiles set access_status = 'SUSPENDED' where id = '${committee.id}';`);
try {
  denied(await rpc('incident_context', contextArgs, committee), 'Suspended committee cannot read evidence');
} finally {
  sql(`update public.profiles set access_status = 'ACTIVE' where id = '${committee.id}';`);
}
assert.deepEqual(success(await rpc('admin_student_incidents', { p_student: b.id }, committee), 'FIND-37 sender profile')
  .map(row => row.id), [incident]);
denied(await rpc('resolve_incident', resolution, a), 'Student cannot resolve an incident');
success(await rpc('resolve_incident', resolution, committee), 'Committee resolves incident');
const duplicateResolution = await rpc('resolve_incident', { ...resolution, p_resolution: 'Otro resultado' }, committee);
assert.equal(duplicateResolution.value?.code, '55000');
const resolved = success(await rpc('committee_incidents', {}, committee), 'Read resolved incident')
  .find((row) => row.id === incident);
assert.ok(resolved?.resolved_at);
assert.equal(resolved.resolution, resolution.p_resolution);
sql(`do $$
begin
    assert exists (select 1 from public.incidents
        where id = '${incident}' and status is null and resolved_at is not null and resolved_by = '${committee.id}');
end;
$$;`);

for (const withEvidence of [false, true]) {
  const content = withEvidence ? 'Captura que se omitirá' : 'Mensaje sin captura';
  success(await rpc('send_message', { p_chat: chat, p_content: content }, b), 'Crear mensaje de prueba');
  const message = success(await read(messages, a), 'Leer mensaje de prueba').find(row => row.content === content);
  const args = { p_chat: chat, p_message: message.id };
  assert.deepEqual(success(await lookupReport(args, a), 'Mensaje aún sin reporte'), []);
  const id = success(await rpc('report_message', {
    ...args, p_description: content, p_has_evidence: withEvidence,
  }, a), 'Reportar otro mensaje');
  if (withEvidence) {
    success(await omit(id, a), 'Renunciar explícitamente a la captura pendiente');
    success(await omit(id, a), 'Reintentar la renuncia');
    denied(await upload('incident-evidence', `${id}/capture`, a, image), 'No subir capturas tras renuncia', true);
  }
  success(await rpc('resolve_incident', { p_incident: id, p_resolution: content }, committee),
    'Atender el caso sin captura');
  assert.deepEqual(success(await lookupReport(args, a), 'Recargar caso atendido sin captura'),
    [{ id, description: content, evidence_pending: false }]);
}
// Una duplicación previa a la migración se conserva y el reintento usa el primer caso.
sql(`insert into public.incidents (reported_by, incident_type, conversation_id, message_id, description, created_at)
    values ('${a.id}', 'MESSAGE', '${chat}', '${sent[0].id}', 'Duplicado histórico', now() + interval '1 second');`);
assert.equal(success(await rpc('report_message', reportMessage, a), 'Reintentar con duplicados previos'), incident);
sql(`do $$ begin
    assert (select count(*) from public.incidents where reported_by = '${a.id}' and message_id = '${sent[0].id}') = 2;
end; $$;`);
console.log('FIND-31: seis envíos concurrentes generaron un caso. La recarga conservó su motivo. La captura pendiente impidió resolverlo hasta la carga o renuncia explícita. Se comprobó el acceso privado y la conservación de duplicados históricos.');

const pendingReport = success(await rpc('publish', publish, a), 'Publish report for suspension test');
const pendingChat = success(await rpc('open_chat', { p_report: pendingReport }, b), 'Open second chat');
const pendingDelivery = { p_report: pendingReport, p_chat: pendingChat, p_type: 'DELIVERED' };
assert.equal(success(await rpc('confirm_delivery_auto', pendingDelivery, b), 'Confirm before suspension')[0].status, 'PUBLISHED');
denied(await rpc('suspend_reported_student', { p_incident: incident }, a), 'Student cannot suspend');
success(await rpc('suspend_reported_student', { p_incident: incident }, committee), 'Committee suspends reported student');
denied(await rpc('publish', publish, b), 'Existing session of newly suspended user cannot publish');
assert.deepEqual(success(await read(messages, b), 'Newly suspended chat participant'), []);
denied(await rpc('confirm_delivery_auto', pendingDelivery, b), 'Suspended participant cannot retry');
denied(await rpc('confirm_delivery_auto', { ...pendingDelivery, p_type: 'RECEIVED' }, a), 'Active counterpart cannot complete a suspended delivery');
sql(`do $$
begin
    assert exists (select 1 from public.reports
        where id = '${pendingReport}' and status = 'PUBLISHED' and recovered_at is null);
    assert (select count(*) from public.delivery_confirmations where report_id = '${pendingReport}') = 1;
    assert exists (select 1 from public.deliveries where report_id = '${pendingReport}'
        and conversation_id = '${pendingChat}' and giver_id = '${b.id}' and receiver_id = '${a.id}');
end;
$$;`);
console.log('FIND-23: Auth sessions, authorization and direct Storage checks passed.');
