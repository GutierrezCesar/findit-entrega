import { useEffect, useRef, useState } from 'react'
import ReportApplication from './features/reportes/Aplicacion'
import AppLayout from './layouts/AppLayout'
import HomePage from './pages/HomePage'
import ChatsPage from './pages/ChatsPage'
import LoginPage from './pages/LoginPage'
import MyPublicationsPage from './pages/MyPublicationsPage'
import NewReportPage from './pages/NewReportPage'
import ProfilePage from './pages/ProfilePage'
import PublishedPage from './pages/PublishedPage'
import RoleSelectionPage from './pages/RoleSelectionPage'
import SearchPage from './pages/SearchPage'
import PrivateChatPage from './pages/PrivateChatPage'
import AdminAccessPage from './pages/AdminAccessPage'
import ReportCard from './components/ReportCard'
import PasswordRecoveryPage from './pages/PasswordRecoveryPage'
import { capturarRecuperacion } from './features/auth/recuperacion'

const initialRecovery = capturarRecuperacion(window.location, window.history)

import { leerAvisos, guardarAviso, estudianteDemo } from './features/reportes/almacen.mjs'
import { campusItems } from './data/items'
import { prepararReporte } from './features/reportes/formulario.mjs'
import { comoTarjeta } from './features/reportes/presentacion.mjs'

function historialInicial() {
  try { return { reports: leerAvisos(), error: '' } }
  catch (error) { return { reports: [], error: error.message } }
}

const locationForHash = () => {
  const [path, query = ''] = window.location.hash.replace(/^#/, '').split('?')
  return { path: path.replace(/^\//, '') || 'role', params: new URLSearchParams(query) }
}

function DemoApp() {
  const [location, setLocation] = useState(locationForHash)
  const [history, setHistory] = useState(historialInicial)
  const focusAfterRead = useRef(false)
  useEffect(() => {
    if (!focusAfterRead.current || history.error) return
    focusAfterRead.current = false
    const heading = document.querySelector('main h1')
    if (heading) { heading.tabIndex = -1; heading.focus() }
  }, [history])
  function retryHistory() {
    const next = historialInicial()
    focusAfterRead.current = !next.error
    setHistory(next)
  }
  const ownReports = history.reports.filter(report => report.autor === estudianteDemo)
  const cards = ownReports.map(comoTarjeta)

  function publish(data, photoUrl) {
    const report = prepararReporte(data, estudianteDemo)
    const saved = guardarAviso({ ...report, photoUrl })
    setHistory(current => ({ reports: [saved, ...current.reports], error: '' }))
    window.location.hash = '#/published?id=' + encodeURIComponent(saved.id)
  }
  const [chatMessages, setChatMessages] = useState({})
  const [activeChatItemId, setActiveChatItemId] = useState(null)
  const addChatMessage = (itemId, message) => setChatMessages((current) => {
    const list = current[itemId] || []
    const entry = typeof message === 'string'
      ? { id: `msg-${itemId}-${list.length}`, author: 'Bruno Salazar', content: message }
      : message
    return { ...current, [itemId]: [...list, entry] }
  })

  useEffect(() => {
    const handleNavigation = () => setLocation(locationForHash())
    window.addEventListener('hashchange', handleNavigation)
    return () => {
      window.removeEventListener('hashchange', handleNavigation)
    }
  }, [])

  if (location.path === 'role') return <RoleSelectionPage />
  if (location.path === 'login') return <LoginPage />

  const route = location.path === 'catalog' || location.path === 'chat' ? 'home' : location.path
  let page
  if (route === 'home') page = <HomePage publishedReports={cards} onOpenChat={item => setActiveChatItemId(item.id)} />
  else if (route === 'search') page = <SearchPage items={campusItems} initialQuery={location.params.get('q') || ''} onOpenChat={item => setActiveChatItemId(item.id)} />
  else if (route === 'detail') {
    const item = campusItems.find(candidate => candidate.id === location.params.get('id'))
    page = item ? <section><a href="#/search">Volver al catálogo</a><h1>Detalle del reporte</h1><ReportCard item={{ ...item, status: 'Publicado' }} variant="detail" onOpenChat={() => setActiveChatItemId(item.id)} showChat />
      </section> : <section><h1>Reporte no disponible</h1><p>No encontramos el reporte o no tienes permiso para verlo.</p><a href="#/search">Volver al catálogo</a></section>
  }
  else if (route === 'chats') page = <ChatsPage chatMessages={chatMessages} onOpenChat={setActiveChatItemId} />
  else if (route === 'my-publications') page = <MyPublicationsPage publishedReports={cards} />
  else if (route === 'new') page = <NewReportPage onPublish={publish} />
  else if (route === 'profile') page = <ProfilePage />
  else if (route === 'published') page = <PublishedPage report={ownReports.find(item => item.id === location.params.get('id')) ?? (!location.params.has('id') ? ownReports[0] : null)} onOpenChat={item => setActiveChatItemId(item.id)} />
  else page = <HomePage />

  return (
    <AppLayout activeRoute={route}>
      {history.error && <div><p role="alert">{history.error}</p><button type="button" className="button button-outline" onClick={retryHistory}>Reintentar lectura del historial</button></div>}
      <p role="note">Demostración con datos ficticios: catálogo y chats no se consultan ni se guardan en Supabase.</p>
      {page}
      {activeChatItemId && (
        <PrivateChatPage
          key={activeChatItemId}
          itemId={activeChatItemId}
          messages={chatMessages[activeChatItemId] || []}
          onSendMessage={addChatMessage}
          onClose={() => setActiveChatItemId(null)}
        />
      )}
    </AppLayout>
  )
}

function App() {
  const [recovery, setRecovery] = useState(initialRecovery)
  const [location, setLocation] = useState(locationForHash)
  useEffect(() => {
    const update = () => setLocation(locationForHash())
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])

  if (recovery) return <PasswordRecoveryPage recovery={recovery} onExit={() => {
    const url = new URL(window.location.href)
    url.searchParams.delete('recovery')
    url.hash = '/login'
    window.history.replaceState(null, '', url)
    setLocation(locationForHash())
    setRecovery(null)
  }} />

  const adminLogin = location.path === 'login' && location.params.get('role') === 'admin'
  const estadisticas = location.path === 'admin/estadisticas'
  const incidentes = location.path === 'admin/incidentes'
  if (adminLogin || estadisticas || incidentes || location.path === 'admin/usuarios') {
    return <AdminAccessPage login={adminLogin} estadisticas={estadisticas} incidentes={incidentes}
      profileId={location.params.get('perfil')} showIncident={location.params.get('vista') === 'incidente'}
      incidentId={location.params.get('incidente')} />
  }
  if (window.location.hash && location.path === 'role') return <RoleSelectionPage />
  return <ReportApplication demo={<DemoApp />} />
}

export default App
