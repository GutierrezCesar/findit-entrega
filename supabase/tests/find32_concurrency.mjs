import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';

const container = process.argv[2];
if (!container?.startsWith('supabase_db_')) {
  throw new Error('Indicar el contenedor local desechable de Supabase.');
}
const a = 'a0000000-0000-4000-8000-000000000001';
const b = 'a0000000-0000-4000-8000-000000000002';
const d = 'a0000000-0000-4000-8000-000000000004';

function sql(query) {
  return new Promise((resolve, reject) => {
    const child = spawn('docker', ['exec', '-i', container, 'psql', '-XqAt',
      '-v', 'ON_ERROR_STOP=1', '-U', 'postgres', '-d', 'postgres']);
    let stdout = '';
    let stderr = '';
    child.stdout.setEncoding('utf8').on('data', chunk => { stdout += chunk; });
    child.stderr.setEncoding('utf8').on('data', chunk => { stderr += chunk; });
    child.on('error', reject);
    child.stdin.on('error', reject);
    child.on('close', code => resolve({ code, stdout: stdout.trim(), stderr }));
    child.stdin.end(query);
  });
}
async function ok(query) {
  const result = await sql(query);
  assert.equal(result.code, 0, result.stderr);
  return result.stdout;
}
const session = (actor, report, chat, action) => `begin;
set local role authenticated;
set local "request.jwt.claim.sub"='${actor}';
select status from public.findit_confirm_delivery_auto('${report}','${chat}','${action}');
commit;`;

for (const kind of ['FOUND', 'LOST']) {
  for (const competingChats of [false, true]) {
    const report = randomUUID();
    const chat = randomUUID();
    const otherChat = randomUUID();
    await ok(`insert into public.reports(id,user_id,report_type,title,public_description,incident_date)
      values('${report}','${a}','${kind}','Concurrencia ficticia','Prueba',current_date);
      insert into public.conversations(id,report_id,claimant_id)
      values('${chat}','${report}','${b}'),('${otherChat}','${report}','${d}');`);
    try {
      if (competingChats) {
        const action = kind === 'FOUND' ? 'RECEIVED' : 'DELIVERED';
        const results = await Promise.all([
          sql(session(b, report, chat, action)),
          sql(session(d, report, otherChat, action)),
        ]);
        assert.equal(results.filter(result => result.code === 0).length, 1);
        assert.match(results.find(result => result.code !== 0).stderr, /insufficient_privilege/);
        const winningChat = results[0].code === 0 ? chat : otherChat;
        const winningActor = results[0].code === 0 ? b : d;
        assert.equal(await ok(`select (d.conversation_id='${winningChat}' and
          count(c.*)=1 and bool_and(c.confirmed_by='${winningActor}'))::text
          from public.deliveries d join public.delivery_confirmations c using(report_id)
          where d.report_id='${report}' group by d.conversation_id;`), 'true');
      } else {
        const giver = kind === 'FOUND' ? a : b;
        const receiver = kind === 'FOUND' ? b : a;
        const results = await Promise.all([
          ok(session(giver, report, chat, 'DELIVERED')),
          ok(session(receiver, report, chat, 'RECEIVED')),
        ]);
        assert.deepEqual(results.sort(), ['PUBLISHED', 'RECOVERED']);
        assert.equal(await ok(`select (r.status='RECOVERED' and count(c.*)=2
          and r.recovered_at=max(c.confirmed_at)
          and bool_and(c.confirmed_by=case c.confirmation_type
            when 'DELIVERED' then d.giver_id else d.receiver_id end))::text
          from public.reports r join public.deliveries d on d.report_id=r.id
          join public.delivery_confirmations c on c.report_id=r.id
          where r.id='${report}' group by r.status,r.recovered_at;`), 'true');
        const before = await ok(`select recovered_at from public.reports where id='${report}';`);
        await ok(session(giver, report, chat, 'DELIVERED'));
        await ok(session(receiver, report, chat, 'RECEIVED'));
        assert.equal(await ok(`select recovered_at from public.reports where id='${report}';`), before);
      }
    } finally {
      await ok(`delete from public.delivery_confirmations where report_id='${report}';
        delete from public.deliveries where report_id='${report}';
        delete from public.conversations where report_id='${report}';
        delete from public.reports where id='${report}';`);
    }
    console.log(`${kind}: ${competingChats ? 'dos chats, una reserva y una confirmación' : 'primera reserva atómica, dos confirmaciones y recuperación única'}`);
  }
}
