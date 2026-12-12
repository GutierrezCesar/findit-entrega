import { useEffect, useState } from 'react'
import { siguienteSesion } from './sesionEvento.js'

export function useSesion(client) {
  const [auth, setAuth] = useState({ loading: true, user: null, accountStatus: null, profileRole: null, error: '' })
  useEffect(() => {
    let active = true
    let notified = false
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      notified = true
      if (active) setAuth((current) => siguienteSesion(current, session))
    })
    client.auth.getSession().then(({ data, error }) => {
      if (active && !notified) {
        const user = data.session?.user ?? null
        setAuth({ loading: Boolean(user), user, accountStatus: null, profileRole: null, error: error ? 'No se pudo recuperar la sesión. Vuelve a iniciar sesión.' : '' })
      }
    }).catch(() => { if (active && !notified) setAuth({ loading: false, user: null, accountStatus: null, profileRole: null, error: 'No se pudo recuperar la sesión.' }) })
    return () => { active = false; data.subscription.unsubscribe() }
  }, [client])

  const userId = auth.user?.id
  useEffect(() => {
    if (!userId) return undefined
    let active = true
    client.rpc('findit_current_profile').then(({ data, error }) => {
      if (active) setAuth((current) => ({
        ...current,
        loading: false,
        accountStatus: error || !data?.access_status ? 'UNKNOWN' : data.access_status,
        profileRole: error || !data?.role ? null : data.role,
        error: error || !data?.access_status || !data?.role ? 'No se pudo verificar el estado de tu cuenta.' : current.error,
      }))
    }).catch(() => {
      if (active) setAuth((current) => ({ ...current, loading: false, accountStatus: 'UNKNOWN', profileRole: null, error: 'No se pudo verificar el estado de tu cuenta.' }))
    })
    return () => { active = false }
  }, [client, userId])

  return auth
}
