import Devolucion from './Devolucion'
import { useEffect, useRef, useState } from 'react'
import Field from '../../components/Field'
import { formatIncidentDate } from '../../data/catalogAdapter.js'
import SearchPage from '../../pages/SearchPage'
import FotoAviso, { ImagenLocal } from '../fotos/FotoAviso'
import { elegirFoto, limitesFoto } from '../fotos/foto.mjs'
import Brand from '../../components/Brand'
import { useSesion } from '../auth/useSesion'
import { iniciarSesion, registrarEstudiante } from '../auth/operaciones.js'
import { clienteConfigurado, crearServicio } from './servidor.mjs'
import { prepararReporte } from './formulario.mjs'
import { buscarCoincidencias } from './coincidencias.mjs'
import MensajesChat from './MensajesChat'
import './aplicacion.css'

function configuration() {
  try {
    const client = clienteConfigurado()
    return { client, service: client && crearServicio(client) }
  } catch (error) { return { error: error.message } }
}

function route() {
  const [path, query] = window.location.hash.slice(1).split('?')
  return { path: path?.replace(/^\//, '') || 'home', params: new URLSearchParams(query) }
}

function rejected(error) {
  // Only a database rejection proves that the mutation did not commit.
  return Boolean(error.cause?.code && /^(22|23|28|42|P0001)/.test(error.cause.code))
}

// servidor.mjs distingue el fallo del catálogo con este mensaje estable.
const MENSAJE_CATALOGO = 'No se pudo cargar el catálogo.'
function esErrorDeCatalogo(error) { return error?.message === MENSAJE_CATALOGO }
function esErrorDeAutorizacion(error) {
  const status = Number(error?.status ?? error?.cause?.status)
  return (status === 401 || status === 403) && !esErrorDeCatalogo(error)
}
function esErrorTemporal(error) {
  const status = Number(error?.status ?? error?.cause?.status)
  return status === 0 || status === 408 || status === 429 || (status >= 500 && status < 600) ||
    error instanceof TypeError || error?.name === 'AbortError'
}

function Alert({ children }) { return children && <p className="find27-notice" role="alert">{children}</p> }

export default function ReportApplication({ demo }) {
  const [config] = useState(configuration)
  if (config.error) return <main className="find27-access"><h1>No se pudo conectar FindIt</h1><Alert>{config.error}</Alert><p>Completa la configuración y vuelve a cargar la página.</p></main>
  if (!config.client) return demo
  return <AuthenticatedApplication client={config.client} service={config.service} />
}

function AuthenticatedApplication({ client, service }) {
  const auth = useSesion(client)
  useEffect(() => {
    if (auth.user && auth.accountStatus === 'ACTIVE' && auth.profileRole === 'ADMIN') {
      window.location.hash = '#/admin/usuarios'
    }
  }, [auth.accountStatus, auth.profileRole, auth.user])
  useEffect(() => {
    const redirectUnauthenticatedUser = () => {
      if (auth.loading || auth.user) return
      const currentPath = route().path
      if (currentPath !== 'login' && currentPath !== 'role') window.location.hash = '#/login'
    }
    redirectUnauthenticatedUser()
    window.addEventListener('hashchange', redirectUnauthenticatedUser)
    return () => window.removeEventListener('hashchange', redirectUnauthenticatedUser)
  }, [auth.loading, auth.user])
  if (auth.loading) return <main className="find27-access" role="status">Comprobando tu sesión…</main>
  if (!auth.user) return <Login client={client} initialError={auth.error} />
  if (auth.accountStatus !== 'ACTIVE') {
    const message = auth.accountStatus === 'SUSPENDED'
      ? 'Tu cuenta está suspendida. Comunícate con el comité para recibir ayuda.'
      : auth.accountStatus === 'PENDING_EMAIL'
        ? 'Confirma tu correo electrónico para activar tu cuenta.'
        : 'No se puede verificar el estado de tu cuenta. No tienes acceso a las funciones privadas.'
    return <main className="find27-access"><h1>Acceso restringido</h1><Alert>{auth.error || message}</Alert>
      <button type="button" onClick={async () => {
        const { error } = await client.auth.signOut()
        if (!error) window.location.hash = '#/login'
      }}>Cerrar sesión</button></main>
  }
  if (auth.profileRole === 'ADMIN') {
    return <main className="find27-access" role="status">Abriendo el panel administrativo…</main>
  }
  if (auth.profileRole !== 'STUDENT') {
    return <main className="find27-access"><h1>Acceso restringido</h1><Alert>{auth.error || 'No se pudo verificar tu perfil.'}</Alert></main>
  }
  return <StudentApplication key={auth.user.id} client={client} service={service} userId={auth.user.id} />
}

function Login({ client, initialError }) {
  const [error, setError] = useState(initialError)
  const [mode, setMode] = useState('login')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  async function login(event) {
    event.preventDefault()
    if (lock.current) return
    lock.current = true; setBusy(true); setError('')
    const values = new FormData(event.currentTarget)
    try {
      await iniciarSesion(client, values.get('email'), values.get('password'))
      // The trusted role is loaded by useSesion after Auth notifies the new session.
      window.location.hash = '#/home'
    } catch (error) { setError(error.message) }
    finally { lock.current = false; setBusy(false) }
  }
  async function register(event) {
    event.preventDefault()
    if (lock.current) return
    lock.current = true; setBusy(true); setError(''); setNotice('')
    const values = new FormData(event.currentTarget)
    try {
      await registrarEstudiante(client, {
        fullName: values.get('full_name'), email: values.get('email'),
        password: values.get('password'), studentCode: values.get('student_code'),
      })
      setMode('login')
      setNotice('Cuenta creada. Revisa tu correo y confirma la dirección antes de iniciar sesión.')
    } catch (error) { setError(error.message) }
    finally { lock.current = false; setBusy(false) }
  }

  return <main className="find27-access">
    <Brand href="#/login" /><h1>Ingreso de estudiantes</h1>
    <p>{mode === 'login' ? 'Usa tu cuenta de estudiante para consultar y publicar avisos del campus.' : 'Registro para estudiantes de Instituto FindIt · Lima Centro.'}</p>
    <form onSubmit={mode === 'login' ? login : register} className="find27-form">
      {mode === 'register' && <Field id="full_name" name="full_name" label="Nombre completo" autoComplete="name" required />}
      <Field id="email" name="email" label="Correo electrónico" type="email" autoComplete="username" required />
      {mode === 'register' && <Field id="student_code" name="student_code" label="Código de estudiante" inputMode="numeric" pattern="[0-9]{9}" maxLength="9" minLength="9" hint="Debe tener exactamente 9 dígitos." required />}
      <Field id="password" name="password" label="Contraseña" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required />
      <Alert>{error}</Alert>
      {notice && <p role="status">{notice}</p>}
      <button className="button button-primary" disabled={busy}>{busy ? (mode === 'login' ? 'Ingresando…' : 'Creando cuenta…') : (mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta')}</button>
    </form>
    {mode === 'login'
      ? <button type="button" onClick={() => { setError(''); setNotice(''); setMode('register') }}>Crear cuenta</button>
      : <button type="button" onClick={() => { setError(''); setNotice(''); setMode('login') }}>Ya tienes cuenta? Iniciar sesión</button>}
    <a href="#/role">Cambiar de perfil</a>
  </main>
}

function StudentApplication({ client, service, userId }) {
  const [location, setLocation] = useState(route)
  const [data, setData] = useState(null)
  const [revision, setRevision] = useState(0)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [logoutBusy, setLogoutBusy] = useState(false)
  const [chatBusy, setChatBusy] = useState(false)
  const [detailState, setDetailState] = useState(null)
  const openLock = useRef(false)
  const content = useRef(null)
  const restoreTrigger = useRef(null)
  const focusAfterRead = useRef(false)
  const [chatOrigin, setChatOrigin] = useState(null)
  useEffect(() => {
    if (!data) return
    if (restoreTrigger.current && location.path !== 'chat') {
      const trigger = [...content.current.querySelectorAll('[data-chat-trigger]')]
        .find(element => element.dataset.chatTrigger === restoreTrigger.current.id)
      restoreTrigger.current = null
      if (trigger) { trigger.focus(); return }
      focusAfterRead.current = true
    }
    if (focusAfterRead.current) {
      focusAfterRead.current = false
      const heading = content.current.querySelector('h1')
      if (heading) { heading.tabIndex = -1; heading.focus() }
    }
  }, [data, location.path])
  function rememberChat(id) { setChatOrigin({ hash: window.location.hash || '#/home', id }) }
  function returnFromChat() {
    restoreTrigger.current = { id: chatOrigin?.id }
    window.location.hash = chatOrigin?.hash || '#/chats'
  }
  function retryRead() {
    focusAfterRead.current = true
    setRevision(value => value + 1)
  }
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    const navigate = () => setLocation(route())
    window.addEventListener('hashchange', navigate)
    return () => { alive.current = false; window.removeEventListener('hashchange', navigate) }
  }, [])
  useEffect(() => {
    let active = true
    let running = false
    async function refresh() {
      if (running) return
      running = true
      try {
        const results = await Promise.allSettled([service.cargar(), service.conversaciones()])
        const failures = results.filter(result => result.status === 'rejected')
        const authorizationFailure = failures.find(result => esErrorDeAutorizacion(result.reason))
        if (authorizationFailure) throw authorizationFailure.reason
        if (failures.length) throw failures[0].reason
        const [reports, conversations] = results.map(result => result.value)
        if (active) { setData({ ...reports, conversations }); setError('') }
      } catch (error) {
        if (active) {
          const temporal = esErrorTemporal(error)
          // A catalog failure must not discard an already loaded history/search.
          // Authorization errors from private reads clear the space; transient
          // network failures keep the last successful private result visible.
          if (!temporal && !esErrorDeCatalogo(error)) setData(null)
          setError(error.message)
        }
      } finally { running = false; if (active) setLoading(false) }
    }
    refresh()
    const interval = window.setInterval(refresh, 5000)
    window.addEventListener('focus', refresh)
    return () => { active = false; window.clearInterval(interval); window.removeEventListener('focus', refresh) }
  }, [service, revision])
  const detailId = location.path === 'detail' ? location.params.get('id') : null
  useEffect(() => {
    if (!detailId) return undefined
    let active = true
    service.detalle(detailId).then(item => {
      if (active) setDetailState({ id: detailId, revision, loading: false, item, error: '' })
    }).catch(error => {
      if (active) setDetailState({ id: detailId, revision, loading: false, item: null, error: error.message })
    })
    return () => { active = false }
  }, [service, detailId, revision])
  async function logout() {
    if (logoutBusy) return
    setLogoutBusy(true)
    try {
      const { error } = await client.auth.signOut()
      if (error) throw Error('No se pudo cerrar la sesión. Inténtalo de nuevo.')
      window.location.hash = '#/login'
    } catch (error) { if (alive.current) { setError(error.message); setLogoutBusy(false) } }
  }
  async function openChat(report) {
    if (openLock.current) return
    openLock.current = true; setChatBusy(true); setError('')
    rememberChat(report.id)
    try {
      const action = await service.iniciarOperacion(userId, () => alive.current)
      if (!alive.current) return
      const id = await action.abrirChat(report.id)
      if (alive.current) { setRevision(value => value + 1); window.location.hash = '#/chat?id=' + encodeURIComponent(id) }
    } catch (error) { if (alive.current) setError(error.message) }
    finally { openLock.current = false; if (alive.current) setChatBusy(false) }
  }
  const path = ['role', 'login'].includes(location.path) ? 'home' : location.path
  // El mensaje de error actual manda: si es del catálogo, la historia cargada
  // sigue siendo válida y no se oculta ni se declara vacía.
  const catalogoError = error === MENSAJE_CATALOGO
  const conversation = data?.conversations.find(item => item.id === location.params.get('id'))
  const report = data?.propios.find(item => item.id === location.params.get('id'))
  const navigation = [['home', 'Home'], ['new', 'Publicar un objeto'], ['my-publications', 'Mis publicaciones'], ['chats', 'Chats'], ['profile', 'Mi perfil']]
  function page() {
    switch (path) {
      case 'new':
        return <ReportForm service={service} userId={userId} onPublished={id => {
          setRevision(value => value + 1)
          window.location.hash = '#/published?id=' + encodeURIComponent(id)
        }} />
      case 'detail': {
        const ownReport = data.propios.find(row => row.id === detailId)
        const publicReport = data.catalogo.find(row => row.id === detailId)
        const loadedDetail = detailState?.id === detailId && detailState?.revision === revision ? detailState : null
        const item = loadedDetail?.item && {
          ...loadedDetail.item,
          ...(ownReport || publicReport || {}),
          esPropio: Boolean(ownReport),
          autor: ownReport?.autor || publicReport?.autor || '',
        }
        const own = location.params.get('from') === 'my-publications'
        if (!detailId) return <section><h1>Publicación no disponible</h1><p>El enlace no incluye un reporte válido.</p><a href="#/home">Volver a Home</a></section>
        if (loadedDetail?.loading || !loadedDetail) return <section><h1>Detalle del reporte</h1><p role="status">Cargando el reporte…</p></section>
        if (loadedDetail.error) return <section><h1>No se pudo cargar el reporte</h1><p role="alert">{loadedDetail.error}</p><button type="button" className="button button-outline" onClick={() => setRevision(value => value + 1)}>Reintentar</button></section>
        if (!item) return <section><h1>Reporte no disponible</h1><p>No encontramos el reporte o no tienes permiso para verlo.</p><a href="#/home">Volver a Home</a></section>
        return <ReportDetail item={item} own={own} service={service} chatBusy={chatBusy} onChat={openChat} />
      }
      case 'published':
        return <section>
          <h1>{report ? 'Tu aviso ya está en Home' : 'Publicación no disponible'}</h1>
          {report ? <>
            <p>{report.titulo}</p>
            <h2>{report.tipo === 'perdido' ? 'Hallazgos parecidos' : 'Pérdidas parecidas'}</h2>
            <ReportList service={service} reports={buscarCoincidencias(report, data.catalogo)} userId={userId} onChat={openChat} busy={chatBusy} empty="Todavía no hay coincidencias. Tu aviso sigue publicado en Home." />
          </> : <p>Consulta Mis publicaciones para ver los avisos de tu cuenta.</p>}
          <div className="find27-actions"><a href="#/home" className="button button-outline">Ir a Home</a><a href="#/my-publications" className="button button-primary">Mis publicaciones</a></div>
        </section>
      case 'chat':
        return conversation
          ? <Chat key={conversation.id} id={conversation.id} service={service} userId={userId} conversation={conversation} reports={[...data.propios, ...data.catalogo]}
            onReturn={returnFromChat} returnTo={chatOrigin?.hash || '#/chats'}
            returnLabel={chatOrigin?.hash.startsWith('#/published') ? 'Volver a coincidencias' : chatOrigin?.hash.startsWith('#/home') ? 'Volver a Home' : 'Volver a Chats'} />
          : <section><h1>Conversación no disponible</h1><p>No se encontró esa conversación en tu cuenta.</p><a href="#/chats">Volver a Chats</a></section>
      case 'chats':
        return <section><h1>Chats</h1>
          {data.conversations.length ? <ul className="find27-conversations">{data.conversations.map(chat => <li key={chat.id}>
            <a data-chat-trigger={chat.id} onClick={() => rememberChat(chat.id)} href={'#/chat?id=' + encodeURIComponent(chat.id)}>{[...data.propios, ...data.catalogo].find(report => report.id === chat.report_id)?.titulo || 'Aviso del campus'}<span> · Abrir conversación</span></a>
          </li>)}</ul> : <p>Todavía no tienes conversaciones. Abre un chat desde una coincidencia o un aviso.</p>}
        </section>
      case 'profile':
        return <section><h1>Mi perfil</h1><p>{data.nombre}</p><p>Estudiante · Sesión activa</p></section>
      case 'my-publications':
        // Un fallo de historial oculta el estado vacío (no sabemos si hay avisos);
        // un fallo de catálogo no lo toca: la historia sí se cargó.
        return <Catalog service={service} key={path} own reports={data.propios} userId={userId} onChat={openChat} busy={chatBusy} suppressEmptyState={Boolean(error) && !catalogoError} />
      case 'home':
      case 'catalog':
      case 'search':
        return <Catalog service={service} key={path} reports={data.catalogo} onChat={openChat} busy={chatBusy} initialQuery={location.params.get('q') || ''} suppressEmptyState={catalogoError} />
      default:
        return <section><h1>Pantalla no disponible</h1><a href="#/home">Ir a Home</a></section>
    }
  }
  return <div className="find27-app">
    <header className="find27-header"><Brand href="#/home" /><span>{data?.nombre || 'Estudiante'}</span><button type="button" onClick={logout} disabled={logoutBusy}>{logoutBusy ? 'Cerrando sesión…' : 'Salir'}</button></header>
    <nav className="find27-navigation" aria-label="Mi espacio">{navigation.map(([key, label]) => <a key={key} href={'#/' + key} aria-current={path === key ? 'page' : undefined}>{label}</a>)}</nav>
    <main ref={content} className="find27-content">
      <Alert>{error}</Alert>{error && <button type="button" className="button button-outline" onClick={retryRead}>Reintentar carga</button>}
      {loading ? <p role="status">Cargando tus publicaciones y el catálogo…</p>
        : data ? page() : <p>No se pudo cargar tu espacio de estudiante.</p>}
    </main>
  </div>
}

function ReportDetail({ item, own, service, chatBusy, onChat }) {
  const status = { publicado: 'Publicado', recuperado: 'Recuperado' }[item.estado] || item.estado
  return <section className="find28-detail">
    <a href={own ? '#/my-publications' : '#/home'}>{own ? 'Volver a Mis publicaciones' : 'Volver a Home'}</a>
    <h1>{item.titulo}</h1>
    <p>{item.tipo === 'perdido' ? 'Objeto perdido' : 'Objeto encontrado'}</p>
    <p>Estado: {status}</p>
    {item.autor && <p>Publicado por: {item.autor}</p>}
    {item.foto && <FotoAviso ruta={item.foto} titulo={item.titulo} service={service} />}
    <p>{item.descripcion}</p>
    <time dateTime={item.fecha}>{formatIncidentDate(item.fecha)}</time>
    {!item.esPropio && item.estado === 'publicado' && <button type="button" className="button button-outline" data-chat-trigger={item.id} disabled={chatBusy} onClick={() => onChat(item)}>{chatBusy ? 'Abriendo chat…' : 'Abrir chat privado'}</button>}
  </section>
}

function Catalog({ own, reports, service, onChat, busy, initialQuery = '', suppressEmptyState = false }) {
  const items = reports.map(report => ({
    id: report.id,
    title: report.titulo,
    category: report.category,
    type: report.tipo === 'perdido' ? 'Perdido' : 'Encontrado',
    description: report.descripcion,
    date: formatIncidentDate(report.fecha),
    dateValue: report.fecha,
    status: { publicado: 'Publicado', recuperado: 'Recuperado' }[report.estado] || report.estado,
    owner: report.autor,
    isOwner: report.esPropio,
    photoPath: report.foto,
  }))
  return <SearchPage items={items} service={service} initialQuery={initialQuery}
    heading={own ? 'Mis publicaciones' : 'Buscar objetos'}
    description={own ? 'Consulta tus avisos guardados en tu cuenta.' : 'Revisa las pérdidas y los hallazgos publicados en el campus.'}
    detailFrom={own ? 'my-publications' : ''}
    emptyHeading={own ? 'Todavía no tienes reportes' : undefined}
    emptyDescription={own ? 'Cuando publiques un objeto, aparecerá aquí.' : undefined}
    emptyAction={own ? { href: '#/new', label: 'Publicar un objeto' } : undefined}
    suppressEmptyState={suppressEmptyState}
    onOpenChat={onChat} chatDisabled={busy} showChat={!own} />
}

function ReportList({ service, own, reports, onChat, busy, empty }) {
  if (!reports.length) return <p>{empty}</p>
  return <div className="find27-reports">{reports.map(report => <article key={report.id} className="find27-report">
    <p>{report.tipo === 'perdido' ? 'Objeto perdido' : 'Objeto encontrado'} · {report.estado === 'recuperado' ? 'Recuperado' : 'Publicado'}</p>
    <h3>{report.titulo}</h3>
    {report.foto && <FotoAviso ruta={report.foto} titulo={report.titulo} service={service} />}
    <a href={'#/detail?id=' + encodeURIComponent(report.id) + (own ? '&from=my-publications' : '')}>Ver detalle</a>
    <p>{report.descripcion}</p><time dateTime={report.fecha}>{formatIncidentDate(report.fecha)}</time>
    {report.esPropio ? <a href={'#/published?id=' + encodeURIComponent(report.id)}>Ver coincidencias</a> : <button type="button" className="button button-outline" disabled={busy} onClick={() => onChat(report)} data-chat-trigger={report.id} aria-label={'Abrir chat sobre ' + report.titulo}>Abrir chat privado</button>}
  </article>)}</div>
}

function ReportForm({ service, userId, onPublished }) {
  const [values, setValues] = useState({ tipo: 'perdido', titulo: '', fecha: '', descripcion: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [uncertain, setUncertain] = useState(false)
  const [foto, setFoto] = useState(null)
  const [avisoGuardado, setAvisoGuardado] = useState(false)
  const adjunto = useRef({ id: null, uploaded: false })
  const pending = useRef(null)
  const lock = useRef(false)
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  async function submit(event) {
    event.preventDefault()
    if (lock.current) return
    lock.current = true; setBusy(true); setError('')
    try {
      const action = await service.iniciarOperacion(userId, () => alive.current)
      if (!alive.current) return
      if (!adjunto.current.id) {
        const { propios } = await action.cargar()
        if (!alive.current) return
        if (pending.current) {
          const saved = propios.find(item => !pending.current.ids.has(item.id) && ['tipo', 'titulo', 'fecha', 'descripcion'].every(key => item[key] === pending.current.report[key]))
          if (!saved) throw Error('La publicación sigue sin confirmarse. Revisa Mis publicaciones; no se reenviará para evitar duplicados.')
          adjunto.current.id = saved.id
        } else {
          const report = prepararReporte(values, userId)
          pending.current = { report, ids: new Set(propios.map(item => item.id)) }
          try { adjunto.current.id = await action.publicar(report) }
          catch (error) { if (rejected(error)) pending.current = null; throw error }
        }
      }
      if (!alive.current) return
      if (foto) {
        setAvisoGuardado(true)
        try { await action.adjuntarFoto(adjunto.current.id, foto, adjunto.current) }
        catch { throw Error('Tu aviso ya está guardado. Reintenta la foto para adjuntarla al mismo aviso.') }
      }
      if (alive.current) onPublished(adjunto.current.id)
    } catch (error) { if (alive.current) { setError(error.message); setUncertain(Boolean(pending.current)) } }
    finally { lock.current = false; if (alive.current) setBusy(false) }
  }
  function update(event) { setValues({ ...values, [event.target.name]: event.target.value }); setError('') }
  return <section><h1>Publicar un objeto</h1><p>El aviso se publica de inmediato en el campus.</p>
    <form className="find27-form" onSubmit={submit}>
      <fieldset disabled={busy || uncertain}>
        <Field as="select" id="type" name="tipo" label="Tipo de publicación" value={values.tipo} onChange={update} required><option value="perdido">Perdí un objeto</option><option value="encontrado">Encontré un objeto</option></Field>
        <Field id="title" name="titulo" label="Nombre del objeto" value={values.titulo} onChange={update} maxLength={80} required />
        <Field id="date" name="fecha" label="Fecha" type="date" value={values.fecha} onChange={update} required />
        <Field as="textarea" id="description" name="descripcion" label="Descripción del objeto y del lugar" value={values.descripcion} onChange={update} rows={4} maxLength={500} required />
        <label htmlFor="report-photo">Foto del objeto (opcional)</label>
        <input id="report-photo" type="file" accept="image/jpeg,image/png" aria-describedby="photo-hint" onChange={event => {
          const input = event.currentTarget
          try {
            setFoto(elegirFoto(Array.from(input.files), limitesFoto)); input.setCustomValidity(''); setError('')
          } catch (error) {
            setFoto(null); input.setCustomValidity(error.message); setError(error.message)
          }
        }} />
        <small id="photo-hint">Una imagen JPG o PNG de hasta 5 MiB.</small>
        {foto && <ImagenLocal archivo={foto} descripcion="Vista previa de la foto" />}
      </fieldset>
      <Alert>{error}</Alert>
      <div className="find27-actions"><button className="button button-primary" disabled={busy}>{busy ? (avisoGuardado ? 'Adjuntando foto…' : 'Comprobando publicación…') : avisoGuardado ? 'Reintentar foto' : uncertain ? 'Comprobar publicación' : 'Publicar ahora'}</button><a href="#/my-publications" className="button button-outline">Mis publicaciones</a></div>
    </form>
  </section>
}

function Chat({ id, service, userId, conversation, reports, onReturn, returnTo, returnLabel }) {
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [loadError, setLoadError] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [uncertain, setUncertain] = useState(false)
  const [revision, setRevision] = useState(0)
  const heading = useRef(null)
  const chat = useRef(null)
  const focusAfterRead = useRef(false)
  useEffect(() => { heading.current?.focus() }, [])
  useEffect(() => {
    if (!loading && !loadError && focusAfterRead.current) {
      focusAfterRead.current = false
      const composer = chat.current.querySelector('#message')
      if (composer && !composer.disabled) composer.focus()
      else heading.current?.focus()
    }
  }, [loading, loadError, messages])
  function retryMessages() {
    focusAfterRead.current = true
    setLoading(true)
    setRevision(value => value + 1)
  }
  const pending = useRef(null)
  const lock = useRef(false)
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  useEffect(() => {
    let active = true
    let requestVersion = 0
    async function load() {
      const version = ++requestVersion
      try {
        const rows = await service.mensajes(id)
        if (active && version === requestVersion) { setMessages(rows); setLoadError('') }
      } catch (error) { if (active && version === requestVersion) { setMessages([]); setLoadError(error.message) } }
      finally { if (active) setLoading(false) }
    }
    if (!id) return
    load()
    const timer = window.setInterval(load, 2000)
    return () => { active = false; window.clearInterval(timer) }
  }, [id, service, revision])
  async function send(event) {
    event.preventDefault()
    if (lock.current || !text.trim()) return
    lock.current = true; setBusy(true); setError('')
    try {
      const action = await service.iniciarOperacion(userId, () => alive.current)
      if (!alive.current) return
      const rows = await action.mensajes(id)
      if (!alive.current) return
      if (pending.current) {
        const saved = rows.some(row => !pending.current.ids.has(row.id) && row.sender_id === userId && row.content === pending.current.text)
        if (!saved) throw Error('El envío sigue sin confirmarse. Actualiza los mensajes; no se reenviará para evitar duplicados.')
      } else {
        pending.current = { text: text.trim(), ids: new Set(rows.map(row => row.id)) }
        try { await action.enviar(id, pending.current.text) }
        catch (error) { if (rejected(error)) pending.current = null; throw error }
      }
      pending.current = null
      if (alive.current) { setText(''); setUncertain(false); setRevision(value => value + 1) }
    } catch (error) { if (alive.current) { setError(error.message); setUncertain(Boolean(pending.current)) } }
    finally { lock.current = false; if (alive.current) setBusy(false) }
  }
  const report = reports.find(report => report.id === conversation?.report_id)
  return <section ref={chat} aria-label="Conversación privada" className="find27-chat" onKeyDown={event => {
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onReturn() }
  }}><a href={returnTo} onClick={event => { event.preventDefault(); onReturn() }}>{returnLabel}</a><h1 ref={heading} tabIndex={-1}>Chat privado</h1><h2>{report?.titulo || 'Conversación sobre un aviso del campus'}</h2>
    <MensajesChat mensajes={messages} cargando={loading} usuarioId={userId} idChat={id} servicio={service} rechazoConfirmado={rejected} />
    {!loading && !messages.length && !error && !loadError && <p>Todavía no hay mensajes. Escribe para comenzar la conversación.</p>}
    <Alert>{error || loadError}</Alert><button type="button" className="button button-outline" onClick={retryMessages}>Actualizar mensajes</button>
    <form onSubmit={send} className="find27-form"><Field as="textarea" id="message" label="Mensaje" value={text} onChange={event => setText(event.target.value)} disabled={busy || uncertain} rows={3} maxLength={2000} required /><button className="button button-primary" disabled={busy || !text.trim() || !id}>{busy ? 'Comprobando envío…' : uncertain ? 'Comprobar envío' : 'Enviar mensaje'}</button></form>
    <Devolucion servicio={service} usuario={userId} aviso={conversation.report_id} chat={id} />
  </section>
}
