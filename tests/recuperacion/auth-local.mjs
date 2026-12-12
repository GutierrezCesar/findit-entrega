import { createClient } from '@supabase/supabase-js'
import { chromium } from '@playwright/test'
import { Buffer } from 'node:buffer'
import process from 'node:process'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createHmac } from 'node:crypto'
import assert from 'node:assert/strict'
const statusPath = process.env.FIND42_LOCAL_STATUS
assert.ok(statusPath, 'Configura FIND42_LOCAL_STATUS con el JSON de supabase status local')
const s = JSON.parse(readFileSync(statusPath))
assert.equal(new URL(s.API_URL).hostname, '127.0.0.1', 'Solo Auth local descartable')
const options = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }
const admin = createClient(s.API_URL, s.SERVICE_ROLE_KEY, options)
const sql = text => execFileSync('docker', ['exec', '-i', 'supabase_db_find42-local-cesar', 'psql', '-X', '-v', 'ON_ERROR_STOP=1', '-U', 'postgres', '-d', 'postgres', '-tAc', text], { encoding: 'utf8' }).trim()
const browser = await chromium.launch()
try {
for (const [width, respuestaPerdida] of [[1440,false],[390,false],[1440,true],[390,true]]) {
 const email = `revision42-${width}-${Date.now()}@example.invalid`
 sql(`INSERT INTO findit_private.registration_email_allowlist(email) VALUES ('${email}')`)
 const { data, error } = await admin.auth.admin.createUser({ email, password: 'Anterior-segura-2026', email_confirm: true, user_metadata: { full_name: 'Cuenta ficticia revisión', student_code: `${Math.floor(Math.random()*900000000)+100000000}` } })
 if(error) throw error
 sql(`UPDATE public.profiles SET access_status='SUSPENDED' WHERE id='${data.user.id}'`)
 const link = await admin.auth.admin.generateLink({ type: 'recovery', email, options: { redirectTo: 'http://127.0.0.1:4243/?recovery=1' } })
 if(link.error) throw link.error
 const verified = await fetch(link.data.properties.action_link, { redirect: 'manual' })
 const callback = verified.headers.get('location')
 assert.ok(callback.includes('access_token='))
 const params = new URLSearchParams(new URL(callback).hash.slice(1))
 const token = params.get('access_token'), refresh = params.get('refresh_token')
 const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64url'))
 const page = await browser.newPage({ viewport: { width, height:900 } })
 let logout=0, refreshes=0
 await page.route('**/auth/v1/logout?*', async route => {
   logout++
   if(logout===1) {
     if(respuestaPerdida) assert.equal((await route.fetch()).status(),204)
     return route.fulfill({ status:503, json:{message:'Fallo local controlado'} })
   }
   return route.continue()
 })
 await page.route('**/auth/v1/token?grant_type=refresh_token', route => { refreshes++; return route.continue() })
 // JWT realmente firmado y vencido, con refresh token todavía válido.
 const body = Buffer.from(JSON.stringify({...payload, exp:Math.floor(Date.now()/1000)-60})).toString('base64url')
 const unsigned = token.split('.')[0]+'.'+body
 const expired = unsigned+'.'+createHmac('sha256',s.JWT_SECRET).update(unsigned).digest('base64url')
 const expiredUrl = new URL(callback); const ep = new URLSearchParams(expiredUrl.hash.slice(1)); ep.set('access_token',expired); expiredUrl.hash=ep.toString()
 const expiredResponse = await admin.auth.getUser(expired)
 assert.ok(expiredResponse.error)
 assert.equal((await admin.auth.getUser(token)).error,null)
 await page.goto(String(expiredUrl))
 await page.getByRole('heading',{name:'Enlace no disponible'}).waitFor()
 assert.equal(refreshes,0)
 assert.equal(sql(`SELECT count(*) FROM auth.sessions WHERE id='${payload.session_id}'`),'1')
 await page.goto('about:blank')
 await page.goto(callback)
 await page.getByLabel('Nueva contraseña',{exact:true}).fill('Nueva-segura-2026')
 await page.getByLabel('Confirmar nueva contraseña').fill('Nueva-segura-2026')
 await page.getByRole('button',{name:'Guardar contraseña',exact:true}).click()
 await page.getByText('Tu contraseña se guardó. Al volver al inicio se reintentará cerrar la sesión temporal.').waitFor()
 assert.equal(logout,1)
 assert.equal(sql(`SELECT count(*) FROM auth.sessions WHERE id='${payload.session_id}'`),respuestaPerdida ? '0' : '1')
 await page.getByRole('button',{name:'Volver al inicio de sesión'}).click()
 await page.getByRole('heading',{name:'Ingreso de estudiantes'}).waitFor()
 assert.equal(logout,2)
 assert.equal(sql(`SELECT count(*) FROM auth.sessions WHERE id='${payload.session_id}'`),'0')
 const isolated = createClient(s.API_URL,s.ANON_KEY,options)
 const revoked = await isolated.auth.refreshSession({refresh_token:refresh})
 assert.ok(revoked.error)
 await page.goto(link.data.properties.action_link)
 await page.getByRole('heading',{name:'Enlace no disponible'}).waitFor()
 await page.goto('about:blank')
 await page.goto(callback)
 await page.getByRole('heading',{name:'Enlace no disponible'}).waitFor()
 assert.equal(sql(`SELECT access_status FROM public.profiles WHERE id='${data.user.id}'`),'SUSPENDED')
 assert.ok((await isolated.auth.signInWithPassword({email,password:'Anterior-segura-2026'})).error)
 assert.equal((await isolated.auth.signInWithPassword({email,password:'Nueva-segura-2026'})).error,null)
 console.log(`${width}px, respuesta de revocación perdida=${respuestaPerdida}: JWT firmado vencido rechazado sin refresh, enlace usado rechazado, callback revocado no actualiza, POST 503 simulado antes/después de revocar; retry POST confirma revocación y refresh token inválido; contraseña anterior rechazada, nueva válida; SUSPENDED.`)
 await page.close()
}
} finally { await browser.close() }
