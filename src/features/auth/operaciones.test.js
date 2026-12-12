import test from 'node:test'
import assert from 'node:assert/strict'
import { iniciarSesion, registrarEstudiante, validarCodigo } from './operaciones.js'

test('normaliza un correo personal completo antes de llamar a Auth', async () => {
    const calls = []
    const auth = { signUp: async (...args) => { calls.push(args); return { data: { user: {}, session: null }, error: null } } }
    await registrarEstudiante({ auth }, {
      fullName: 'Estudiante Ejemplo', email: '  Alumna.Personal@Example.Invalid  ', password: 'ficticia', studentCode: '123456789',
    })
    assert.equal(calls.length, 1)
    assert.equal(calls[0][0].email, 'alumna.personal@example.invalid')
  })

test('rechaza códigos que no tienen exactamente nueve dígitos', () => {
    assert.equal(validarCodigo('12345678'), false)
    assert.equal(validarCodigo('12345678x'), false)
    assert.equal(validarCodigo('123456789'), true)
  })

test('muestra un error claro cuando el código ya está registrado', async () => {
    const auth = { signUp: async () => ({ data: {}, error: { code: '23505', message: 'student_code already registered' } }) }
    await assert.rejects(registrarEstudiante({ auth }, {
      fullName: 'Estudiante Ejemplo', email: 'alumna@alumnos.findit.test', password: 'ficticia', studentCode: '123456789',
    }), /Ese código de estudiante ya está registrado\./)
  })

test('no envía una marca de confianza ni privilegios dentro de metadatos cliente', async () => {
    const calls = []
    const auth = { signUp: async (...args) => { calls.push(args); return { data: { user: {}, session: null }, error: null } } }
    await registrarEstudiante({ auth }, {
      fullName: 'Estudiante Ejemplo', email: 'alumna@alumnos.findit.test', password: 'ficticia', studentCode: '123456789',
      role: 'ADMIN', access_status: 'ACTIVE',
    })
    assert.deepEqual(calls[0][0].options.data, { full_name: 'Estudiante Ejemplo', student_code: '123456789' })
  })

test('distingue credenciales incorrectas de una cuenta sin confirmar', async () => {
    let error = { code: 'email_not_confirmed' }
    const auth = { signInWithPassword: async () => ({ error }) }
    await assert.rejects(iniciarSesion({ auth }, 'a@alumnos.findit.test', 'ficticia'), /Confirma tu correo electrónico antes de iniciar sesión\./)
    error = { code: 'invalid_credentials' }
    await assert.rejects(iniciarSesion({ auth }, 'a@alumnos.findit.test', 'incorrecta'), /No se pudo iniciar sesión\. Revisa tu correo y contraseña e inténtalo de nuevo\./)
  })
