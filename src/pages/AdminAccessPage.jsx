import { useEffect, useMemo, useState } from 'react'
import AuthShell from '../components/AuthShell'
import Field from '../components/Field'
import Icon from '../components/Icon'
import AdminLayout from '../layouts/AdminLayout'
import { useSesion } from '../features/auth/useSesion'
import { clienteConfigurado } from '../features/reportes/servidor.mjs'
import { crearAdaptadorSupabase } from '../features/usuarios/adaptador-supabase.js'
import AdminUsersPage from './AdminUsersPage'
import AdminIncidentsPage from './AdminIncidentsPage'
import { crearAdaptadorSupabase as crearAdaptadorIncidentes } from '../features/incidentes/adaptador-supabase.js'
import AdminStatisticsPage from './AdminStatisticsPage'
import { crearAdaptadorSupabase as crearAdaptadorEstadisticas } from '../features/estadisticas/adaptador-supabase.js'

const comite = { rol: 'ADMIN', estado: 'ACTIVE' }
const registro = '#/admin/usuarios'

function AccessStatus({ title, children }) {
  return <AdminLayout navigation={[]}><h1>{title}</h1>{children}</AdminLayout>
}

function CommitteeLogin({ client, sessionError }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  async function submit(event) {
    event.preventDefault()
    if (pending) return
    const values = new FormData(event.currentTarget)
    setPending(true)
    setError('')
    try {
      const result = await client.auth.signInWithPassword({
        email: values.get('email').trim(), password: values.get('password'),
      })
      if (result.error) throw result.error
    } catch {
      setError('No se pudo iniciar sesión. Verifica tus datos e inténtalo de nuevo.')
    } finally {
      setPending(false)
    }
  }
  return (
    <AuthShell className="login-page admin-demo-login">
      <div className="login-content">
        <h2>Administración del campus</h2>
        <p className="login-subtitle">Ingresa con tu cuenta del comité.</p>
        <form className="login-form" onSubmit={submit}>
          <Field id="admin-email" name="email" label="Correo institucional" type="email" autoComplete="username" required />
          <Field id="admin-password" name="password" label="Contraseña" type="password" autoComplete="current-password" required />
          <button className="login-submit" type="submit" disabled={pending}>
            Iniciar sesión <Icon name="arrow" size={18} />
          </button>
        </form>
        {(error || sessionError) && <p className="auth-notice" role="alert">{error || sessionError}</p>}
        <div className="login-links"><a href="#/role">Cambiar de perfil</a></div>
      </div>
    </AuthShell>
  )
}

function CommitteeSession({ client, user, login, estadisticas, incidentes, incidentId, profileId, showIncident }) {
  const adaptador = useMemo(() => crearAdaptadorSupabase(client, user.id), [client, user.id])
  const adaptadorEstadisticas = useMemo(() => crearAdaptadorEstadisticas(client), [client])
  const adaptadorIncidentes = useMemo(() => crearAdaptadorIncidentes(client, user.id), [client, user.id])
  const [check, setCheck] = useState(null)
  const [retry, setRetry] = useState(0)
  const [signOutError, setSignOutError] = useState('')
  const [signingOut, setSigningOut] = useState(false)
  const access = check?.retry === retry ? check : null

  useEffect(() => {
    let active = true
    adaptador.verificarAcceso().then(
      () => { if (active) setCheck({ retry }) },
      (error) => { if (active) setCheck({ retry, error }) },
    )
    return () => { active = false }
  }, [adaptador, retry])

  useEffect(() => {
    if (login && access && !access.error && !signingOut) window.location.hash = registro
  }, [access, login, signingOut])

  async function signOut(event) {
    event.preventDefault()
    if (signingOut) return
    setSigningOut(true)
    setSignOutError('')
    try {
      const { error } = await client.auth.signOut()
      if (error) throw error
      window.location.hash = '#/role'
    } catch {
      setSignOutError('No se pudo cerrar la sesión. Inténtalo de nuevo.')
      setSigningOut(false)
    }
  }

  if (!access || signingOut) return <AccessStatus title={signingOut ? 'Cerrando sesión…' : 'Comprobando acceso…'} />
  if (access.error) {
    const denied = access.error.codigo === 'SIN_PERMISO'
    return <AccessStatus title={denied ? 'Acceso denegado' : 'No se pudo comprobar el acceso'}>
      <p role="alert">{denied ? 'Esta operación requiere una cuenta activa del comité.' : 'Comprueba la conexión y vuelve a intentarlo.'}</p>
      {signOutError && <p role="alert">{signOutError}</p>}
      <button type="button" className="admin-button" onClick={() => setRetry((value) => value + 1)}>Reintentar</button>
      <button type="button" className="admin-button" onClick={signOut}>Cerrar sesión</button>
    </AccessStatus>
  }
  if (estadisticas) return <AdminStatisticsPage actor={comite} adaptador={adaptadorEstadisticas}
    onSignOut={signOut} sessionError={signOutError} />
  if (incidentes) return <AdminIncidentsPage actor={comite} adaptador={adaptadorIncidentes} incidentId={incidentId}
    onSignOut={signOut} sessionError={signOutError} />
  return <AdminUsersPage actor={comite} adaptador={adaptador}
    profileId={profileId} showIncident={showIncident} onSignOut={signOut} sessionError={signOutError} />
}

function SessionEntry({ client, ...vista }) {
  const auth = useSesion(client)
  useEffect(() => {
    if (!auth.loading && !auth.user && !vista.login) window.location.hash = '#/login?role=admin'
  }, [auth.loading, auth.user, vista.login])
  if (auth.loading) return <AccessStatus title="Comprobando sesión…" />
  if (!auth.user) return <CommitteeLogin client={client} sessionError={auth.error} />
  if (auth.accountStatus !== 'ACTIVE' || auth.profileRole !== 'ADMIN') {
    return <AccessStatus title="Acceso denegado">
      <p role="alert">Esta operación requiere una cuenta activa del comité.</p>
    </AccessStatus>
  }
  return <CommitteeSession key={auth.user.id} client={client} user={auth.user} {...vista} />
}

export default function AdminAccessPage(props) {
  let client
  try { client = clienteConfigurado() } catch { /* La vista explica cómo recuperar el acceso. */ }
  if (!client) return <AccessStatus title="Acceso administrativo no disponible">
    <p role="alert">Configura la conexión con Supabase para iniciar sesión.</p>
    <a className="admin-button" href="#/role">Cambiar de perfil</a>
  </AccessStatus>
  return <SessionEntry client={client} {...props} />
}
