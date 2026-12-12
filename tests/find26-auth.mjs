import { Buffer } from 'node:buffer'

const userId = 'a0000000-0000-4000-8000-000000000026'
const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url')
const accessToken = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ sub: userId, exp: 4102444800, role: 'authenticated' })}.test`
const user = {
  id: userId, email: 'alumna.personal@example.invalid', aud: 'authenticated',
  app_metadata: { provider: 'email', providers: ['email'] },
  user_metadata: { full_name: 'Estudiante Ficticia', student_code: '123456789' },
  email_confirmed_at: '2026-12-09T12:00:00.000Z',
}

export async function simularAuthFind26(page, { status = 'ACTIVE', role = 'STUDENT', metadataRole, login = 'valid', signup = 'created' } = {}) {
  const operations = []
  const headers = {
    'access-control-allow-origin': '*',
    'access-control-allow-headers': '*',
    'access-control-allow-methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'x-supabase-api-version': '2024-01-01',
  }
  const send = (route, body, statusCode = 200) => route.fulfill({ status: statusCode, headers, json: body })

  await page.route('http://127.0.0.1:54329/**', async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers })
    if (url.pathname === '/auth/v1/settings') return send(route, { disable_signup: false, mailer_autoconfirm: false })
    if (url.pathname === '/auth/v1/user') return send(route, user)
    if (url.pathname === '/auth/v1/signup') {
      const body = request.postDataJSON()
      operations.push(['signup', body])
      if (signup === 'duplicate') return send(route, { code: '23505', message: 'student_code already registered' }, 422)
      if (signup === 'unauthorized') return send(route, { code: 'unexpected_failure', message: 'Registration email is not authorized' }, 500)
      if (signup === 'internal') return send(route, { code: 'unexpected_failure', message: 'Database error saving new user' }, 500)
      return send(route, {
        user: { ...user, email: body.email, user_metadata: body.data },
        session: null,
      })
    }
    if (url.pathname === '/auth/v1/token') {
      const body = request.postDataJSON()
      operations.push(['login', body])
      if (login === 'wrong') return send(route, { code: 'invalid_credentials', message: 'Invalid login credentials' }, 400)
      if (login === 'unconfirmed') return send(route, { error_code: 'email_not_confirmed', msg: 'Email not confirmed' }, 400)
      return send(route, {
        access_token: accessToken, refresh_token: 'refresh-ficticio', expires_in: 3600, token_type: 'bearer',
        user: { ...user, email: body.email, user_metadata: metadataRole ? { role: metadataRole } : user.user_metadata },
      })
    }
    if (url.pathname === '/auth/v1/logout') {
      operations.push(['logout'])
      return route.fulfill({ status: 204, headers })
    }
    if (url.pathname === '/rest/v1/rpc/findit_current_profile') return send(route, { role, access_status: status })
    if (url.pathname.startsWith('/rest/v1/rpc/findit_admin_') || url.pathname === '/rest/v1/rpc/findit_suspend_reported_student') {
      if (role !== 'ADMIN') return send(route, { code: '42501', message: 'permission denied' }, 403)
      return send(route, [])
    }
    if (url.pathname === '/rest/v1/profiles') {
      const profile = { id: user.id, full_name: 'Estudiante Ficticia', access_status: status }
      return send(route, request.headers().accept?.includes('application/vnd.pgrst.object+json') ? profile : [profile])
    }
    if (url.pathname === '/rest/v1/reports' || url.pathname === '/rest/v1/conversations' || url.pathname === '/rest/v1/rpc/findit_catalog') return send(route, [])
    throw new Error(`Unexpected local auth request: ${request.method()} ${url.pathname}`)
  })
  return operations
}
