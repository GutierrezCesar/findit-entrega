export function validarCodigo(value) {
  return /^\d{9}$/.test(String(value ?? ''))
}

export async function registrarEstudiante(client, values, redirectTo = globalThis.location?.origin) {
  const fullName = String(values.fullName ?? '').trim()
  const email = String(values.email ?? '').trim().toLowerCase()
  const studentCode = String(values.studentCode ?? '').trim()
  if (!/^[^\s@]+@[^\s@]+$/.test(email)) throw Error('Escribe un correo electrónico válido.')
  if (!validarCodigo(studentCode)) throw Error('El código de estudiante debe tener exactamente 9 dígitos.')
  if (!fullName) throw Error('Escribe tu nombre completo.')

  const { data, error } = await client.auth.signUp({
    email,
    password: values.password,
    options: {
      ...(redirectTo ? { emailRedirectTo: redirectTo } : {}),
      data: { full_name: fullName, student_code: studentCode },
    },
  })
  if (error) {
    if (error.code === '23505' || /student_code already registered/i.test(error.message ?? '')) {
      throw Error('Ese código de estudiante ya está registrado.')
    }
    throw Error('No se pudo crear la cuenta. Revisa los datos e inténtalo de nuevo.')
  }
  return data
}

export async function iniciarSesion(client, email, password) {
  const { error } = await client.auth.signInWithPassword({ email: String(email ?? '').trim(), password })
  if (error?.code === 'email_not_confirmed') throw Error('Confirma tu correo electrónico antes de iniciar sesión.')
  if (error) throw Error('No se pudo iniciar sesión. Revisa tu correo y contraseña e inténtalo de nuevo.')
}
