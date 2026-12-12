import { expect, test } from '@playwright/test'
import { simularAuthFind26 } from './find26-auth.mjs'

const loginRoute = '/#/login'

async function register(page, { email = 'alumna.personal@example.invalid', code = '123456789' } = {}) {
  await page.getByRole('button', { name: 'Crear cuenta' }).click()
  await page.getByLabel('Nombre completo').fill('Estudiante Ficticia')
  await page.getByLabel('Correo electrónico').fill(email)
  await page.getByLabel('Código de estudiante').fill(code)
  await page.getByLabel('Contraseña').fill('solo-pruebas')
}

async function login(page) {
  await page.getByLabel('Correo electrónico').fill('alumna.personal@example.invalid')
  await page.getByLabel('Contraseña').fill('solo-pruebas')
  await page.getByRole('button', { name: 'Iniciar sesión' }).click()
}

test('registro acepta un correo personal y pide confirmar dirección', async ({ page }) => {
  const operations = await simularAuthFind26(page)
  await page.goto(loginRoute)
  await register(page, { email: '  ALUMNA.Personal@Example.Invalid  ' })
  await page.getByRole('button', { name: 'Crear cuenta' }).last().click()
  await expect(page.getByRole('status')).toContainText('confirma la dirección')
  expect(operations[0][0]).toBe('signup')
  expect(operations[0][1].email).toBe('alumna.personal@example.invalid')
  expect(operations[0][1].data.student_code).toBe('123456789')
})

test('registro envía segundo correo del mismo proveedor para rechazo autoritativo', async ({ page }) => {
  const operations = await simularAuthFind26(page, { signup: 'unauthorized' })
  await page.goto(loginRoute)
  await register(page, { email: 'second@example.invalid' })
  await page.getByRole('button', { name: 'Crear cuenta' }).last().click()
  await expect(page.getByRole('alert')).toContainText('No se pudo crear la cuenta.')
  expect(operations.some(([kind, body]) => kind === 'signup' && body.email === 'second@example.invalid')).toBe(true)
})

test('registro muestra rechazo del backend para un correo no autorizado del dominio', async ({ page }) => {
  const operations = await simularAuthFind26(page, { signup: 'unauthorized' })
  await page.goto(loginRoute)
  await register(page, { email: 'other@example.invalid' })
  await page.getByRole('button', { name: 'Crear cuenta' }).last().click()
  await expect(page.getByRole('alert')).toContainText('No se pudo crear la cuenta.')
  await expect(page.getByRole('alert')).not.toContainText('Registration email is not authorized')
  expect(operations.some(([kind, body]) => kind === 'signup' && body.email === 'other@example.invalid')).toBe(true)
})

test('registro rechaza un código con formato incorrecto', async ({ page }) => {
  const operations = await simularAuthFind26(page)
  await page.goto(loginRoute)
  await register(page, { code: '12345678' })
  const code = page.getByLabel('Código de estudiante')
  expect(await code.evaluate((input) => input.checkValidity())).toBe(false)
  await page.getByRole('button', { name: 'Crear cuenta' }).last().click()
  expect(operations.some(([kind]) => kind === 'signup')).toBe(false)
})

test('registro informa que el código ya está registrado', async ({ page }) => {
  const operations = await simularAuthFind26(page, { signup: 'duplicate' })
  await page.goto(loginRoute)
  await register(page)
  await page.getByRole('button', { name: 'Crear cuenta' }).last().click()
  await expect(page.getByRole('alert')).toContainText('Ese código de estudiante ya está registrado.')
  expect(operations.some(([kind]) => kind === 'signup')).toBe(true)
})

test('oculta errores internos de Auth cuando falla un registro concurrente', async ({ page }) => {
  await simularAuthFind26(page, { signup: 'internal' })
  await page.goto(loginRoute)
  await register(page)
  await page.getByRole('button', { name: 'Crear cuenta' }).last().click()
  await expect(page.getByRole('alert')).toContainText('No se pudo crear la cuenta.')
  await expect(page.getByRole('alert')).not.toContainText('Database error saving new user')
})

test('inicia sesión con credenciales válidas', async ({ page }) => {
  await simularAuthFind26(page)
  await page.goto(loginRoute)
  await login(page)
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible()
})

test('ignora rol ADMIN manipulado en metadatos cuando el perfil dice STUDENT', async ({ page }) => {
  await simularAuthFind26(page, { role: 'STUDENT', metadataRole: 'ADMIN' })
  await page.goto(loginRoute)
  await login(page)
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Administración del campus' })).toHaveCount(0)
})

test('muestra un mensaje genérico para credenciales incorrectas', async ({ page }) => {
  await simularAuthFind26(page, { login: 'wrong' })
  await page.goto(loginRoute)
  await login(page)
  await expect(page.getByRole('alert')).toContainText('Revisa tu correo y contraseña')
})

test('avisa cuando la cuenta no confirmó su correo', async ({ page }) => {
  await simularAuthFind26(page, { login: 'unconfirmed' })
  await page.goto(loginRoute)
  await login(page)
  await expect(page.getByRole('alert')).toContainText('Confirma tu correo electrónico')
})

test('restaura una sesión válida después de recargar', async ({ page }) => {
  await simularAuthFind26(page)
  await page.goto(loginRoute)
  await login(page)
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible()
})

test('cierra la sesión y vuelve al inicio de sesión', async ({ page }) => {
  const operations = await simularAuthFind26(page)
  await page.goto(loginRoute)
  await login(page)
  await page.getByRole('button', { name: 'Salir' }).click()
  await expect(page.getByRole('button', { name: 'Iniciar sesión' })).toBeVisible()
  expect(operations.some(([kind]) => kind === 'logout')).toBe(true)
})

test('bloquea la ruta privada después de cerrar sesión', async ({ page }) => {
  await simularAuthFind26(page)
  await page.goto(loginRoute)
  await login(page)
  await page.getByRole('button', { name: 'Salir' }).click()
  await page.goto('/#/home')
  await expect(page.getByRole('button', { name: 'Iniciar sesión' })).toBeVisible()
  await expect(page).toHaveURL(/#\/login$/)
  await expect(page.getByRole('heading', { name: 'Home' })).toHaveCount(0)
})

test('restringe una cuenta suspendida antes de montar las rutas privadas', async ({ page }) => {
  await simularAuthFind26(page, { status: 'SUSPENDED' })
  await page.goto(loginRoute)
  await login(page)
  await expect(page.getByRole('heading', { name: 'Acceso restringido' })).toBeVisible()
  await expect(page.getByRole('alert')).toContainText('Tu cuenta está suspendida')
  await expect(page.getByRole('heading', { name: 'Home' })).toHaveCount(0)
})

test('el registro no envía al cliente campos para asignar ADMIN o modificar el estado', async ({ page }) => {
  const operations = await simularAuthFind26(page)
  await page.goto(loginRoute)
  await register(page)
  await page.getByRole('button', { name: 'Crear cuenta' }).last().click()
  const metadata = operations.find(([kind]) => kind === 'signup')[1].data
  expect(metadata).toEqual({ full_name: 'Estudiante Ficticia', student_code: '123456789' })
  expect(metadata).not.toHaveProperty('role')
  expect(metadata).not.toHaveProperty('access_status')
})

test('redirige al administrador que inicia sesión desde el formulario de estudiantes', async ({ page }) => {
  await simularAuthFind26(page, { role: 'ADMIN' })
  await page.goto('/#/login')
  await page.getByLabel('Correo electrónico').fill('admin@example.invalid')
  await page.getByLabel('Contraseña').fill('solo-pruebas')
  await page.getByRole('button', { name: 'Iniciar sesión' }).click()
  await expect(page).toHaveURL(/#\/admin\/usuarios/)
  await expect(page.getByRole('heading', { name: 'Registro de estudiantes' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Home' })).toHaveCount(0)
})

test('restaura el rol ADMIN y conserva el panel administrativo después de recargar', async ({ page }) => {
  await simularAuthFind26(page, { role: 'ADMIN' })
  await page.goto('/#/login')
  await page.getByLabel('Correo electrónico').fill('admin@example.invalid')
  await page.getByLabel('Contraseña').fill('solo-pruebas')
  await page.getByRole('button', { name: 'Iniciar sesión' }).click()
  await expect(page.getByRole('heading', { name: 'Registro de estudiantes' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Registro de estudiantes' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Home' })).toHaveCount(0)
})

test('redirige al panel administrativo según el rol confiable del perfil', async ({ page }) => {
  await simularAuthFind26(page, { role: 'ADMIN' })
  await page.goto('/#/login?role=admin')
  await page.getByLabel('Correo institucional').fill('admin@example.invalid')
  await page.getByLabel('Contraseña').fill('solo-pruebas')
  await page.getByRole('button', { name: 'Iniciar sesión' }).click()
  await expect(page).toHaveURL(/#\/admin\/usuarios/)
  await expect(page.getByRole('heading', { name: 'Registro de estudiantes' })).toBeVisible()
})

test('el administrador que abre una ruta estudiantil no ve el formulario de publicación', async ({ page }) => {
  await simularAuthFind26(page, { role: 'ADMIN' })
  await page.goto('/#/new')
  await login(page)
  await expect(page).toHaveURL(/#\/admin\/usuarios/)
  await expect(page.getByRole('heading', { name: 'Acceso denegado' })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: /publicar|reporte/i })).toHaveCount(0)
})

test('el acceso directo a una ruta administrativa sin sesión muestra el login administrativo', async ({ page }) => {
  await simularAuthFind26(page)
  await page.goto('/#/admin/usuarios')
  await expect(page.getByRole('heading', { name: 'Administración del campus' })).toBeVisible()
  await expect(page).toHaveURL(/#\/login\?role=admin$/)
  await expect(page.getByRole('heading', { name: 'Registro de estudiantes' })).toHaveCount(0)
})

test('el estudiante no puede abrir directamente el panel administrativo', async ({ page }) => {
  await simularAuthFind26(page)
  await page.goto('/#/admin/usuarios')
  await page.getByLabel('Correo institucional').fill('alumna.personal@example.invalid')
  await page.getByLabel('Contraseña').fill('solo-pruebas')
  await page.getByRole('button', { name: 'Iniciar sesión' }).click()
  await expect(page.getByRole('heading', { name: 'Acceso denegado' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Home' })).toHaveCount(0)
})

test('el acceso directo a una ruta estudiantil sin sesión muestra el login', async ({ page }) => {
  await simularAuthFind26(page)
  await page.goto('/#/new')
  await expect(page.getByRole('heading', { name: 'Ingreso de estudiantes' })).toBeVisible()
  await expect(page).toHaveURL(/#\/login$/)
  await expect(page.getByRole('heading', { name: /publicar/i })).toHaveCount(0)
})
