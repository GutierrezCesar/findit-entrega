import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';

const container = process.argv[2];
if (!container?.startsWith('supabase_db_')) {
  throw new Error('Specify the disposable local Supabase database container.');
}

const a = 'a0000000-0000-4000-8000-000000000001';
const b = 'a0000000-0000-4000-8000-000000000002';
const d = 'a0000000-0000-4000-8000-000000000004';
const report = 'e0000000-0000-4000-8000-000000000001';
const chats = [
  { id: 'c0000000-0000-4000-8000-000000000011', giver: b },
  { id: 'c0000000-0000-4000-8000-000000000014', giver: d },
];

function runSql(sql) {
  return new Promise((resolve, reject) => {
    const process = spawn('docker', [
      'exec', '-i', container, 'psql', '-XqAt', '-v', 'ON_ERROR_STOP=1',
      '-U', 'postgres', '-d', 'postgres',
    ]);
    let stdout = '';
    let stderr = '';
    process.stdout.setEncoding('utf8').on('data', (chunk) => { stdout += chunk; });
    process.stderr.setEncoding('utf8').on('data', (chunk) => { stderr += chunk; });
    process.stdin.on('error', reject);
    process.on('error', reject);
    process.on('close', (code) => resolve({ code, stdout: stdout.trim(), stderr }));
    process.stdin.end(sql);
  });
}

async function successful(sql) {
  const result = await runSql(sql);
  assert.equal(result.code, 0, result.stderr);
  return result.stdout;
}

function session(actor, call) {
  return `begin;
set local "request.jwt.claim.sub" = '${actor}';
${call}
commit;`;
}

// Fail before touching data if the original local seed is not present.
assert.equal(await successful(`
  select count(*) from public.reports
  where id = '${report}' and status = 'PUBLISHED'
    and not exists (select 1 from public.deliveries where report_id = '${report}');
`), '1');
await successful(`
  update public.reports set created_at = clock_timestamp() - interval '1 day'
  where id = '${report}';
`);

const reservations = await Promise.all(chats.map(({ id, giver }) => runSql(session(giver, `
  select findit_private.reserve_delivery('${report}', '${id}', '${giver}', '${a}');
`))));
assert.equal(reservations.filter(({ code }) => code === 0).length, 1);
const losingReservation = reservations.find(({ code }) => code !== 0);
assert.match(losingReservation.stderr, /already has a delivery reservation/);
const winner = chats[reservations.findIndex(({ code }) => code === 0)];

const confirmations = await Promise.all([
  successful(session(winner.giver, `
    select status from findit_private.confirm_delivery('${report}', '${winner.id}', 'DELIVERED');
  `)),
  successful(session(a, `
    select status from findit_private.confirm_delivery('${report}', '${winner.id}', 'RECEIVED');
  `)),
]);
assert.deepEqual(confirmations.sort(), ['PUBLISHED', 'RECOVERED']);
assert.equal(await successful(`
  select count(*) from public.delivery_confirmations where report_id = '${report}';
`), '2');
assert.equal(await successful(`
  select (r.status = 'RECOVERED'
    and r.recovered_at = max(c.confirmed_at)
    and bool_and(c.confirmed_by = case c.confirmation_type
        when 'DELIVERED' then d.giver_id else d.receiver_id end))::text
  from public.reports r
  join public.deliveries d on d.report_id = r.id
  join public.delivery_confirmations c on c.report_id = r.id
  where r.id = '${report}' and d.conversation_id = '${winner.id}'
  group by r.status, r.recovered_at;
`), 'true');
console.log('One reservation, two authorized confirmations, one recovery.');
