import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

const migration = (name) => readFile(new URL(`../supabase/migrations/${name}`, import.meta.url), 'utf8')
const readSeed = () => readFile(new URL('../supabase/seed.sql', import.meta.url), 'utf8')

test('migration 003 enforces the strict full-address allowlist from first installation', async () => {
  const sql = await migration('20261209000300_find_26_email_allowlist.sql')

  assert.match(sql, /registration_email_allowlist/)
  assert.match(sql, /lower\(pg_catalog\.btrim\(new\.email\)\)/)
  assert.match(sql, /where a\.email = v_email/)
  assert.match(sql, /'STUDENT', 'PENDING_EMAIL'/)
  assert.doesNotMatch(sql, /raw_user_meta_data\s*->>\s*'findit_registration'/)
  assert.doesNotMatch(sql, /registration_policy|alumnos\.findit\.test|Institutional email domain/i)
})

test('migration 004 remains the forward migration with the profile RPC', async () => {
  const sql = await migration('20261209000400_find_26_strict_email_allowlist_and_profile_role.sql')

  assert.match(sql, /create or replace function findit_private\.provision_findit_registration/)
  assert.match(sql, /create or replace function public\.findit_current_profile/)
  assert.match(sql, /where p\.id = \(select auth\.uid\(\)\)/)
})

test('local seed authorizes fixtures before Auth inserts and does not duplicate trigger-created profiles', async () => {
  const sql = await readSeed()
  const allowlist = sql.indexOf('insert into findit_private.registration_email_allowlist')
  const authUsers = sql.indexOf('insert into auth.users')

  assert.ok(allowlist >= 0 && allowlist < authUsers)
  assert.match(sql, /raw_user_meta_data/)
  assert.match(sql, /email_confirmed_at = created_at/)
  assert.doesNotMatch(sql, /insert into public\.profiles\s*\(/i)
  assert.match(sql, /update public\.profiles[\s\S]*role\s*=\s*fixture\.role/i)
})

test('seed fixtures represent confirmed active accounts and a privileged local admin', async () => {
  const sql = await readSeed()

  assert.match(sql, /role\s*=\s*fixture\.role/i)
  assert.match(sql, /fixture\.role\s*=\s*'ADMIN'/i)
  assert.match(sql, /email_confirmed_at\s*=\s*created_at/i)
})
