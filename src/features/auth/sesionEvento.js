// Estado de autenticación tras un evento de Supabase Auth.
// Un refresco de token del mismo usuario no debe volver a `loading` ni borrar
// el perfil ya cargado: solo un usuario distinto o el cierre de sesión lo hacen.
export function siguienteSesion(current, session) {
  const nextUser = session?.user ?? null
  if (!nextUser) {
    return { loading: false, user: null, accountStatus: null, profileRole: null, error: '' }
  }
  if (current.user?.id === nextUser.id) {
    return { ...current, user: nextUser }
  }
  return { loading: true, user: nextUser, accountStatus: null, profileRole: null, error: '' }
}
