import { useState } from 'react'
import Brand from '../components/Brand'
import Icon from '../components/Icon'
import Navigation from '../components/Navigation'

function AppLayout({ activeRoute, children }) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  return (
    <div className={`workspace-shell${isCollapsed ? ' sidebar-collapsed' : ''}`}>
      <header className="workspace-topbar">
        <Brand href="#/home" />
        <span className="campus-role">CAMPUS <b>/</b> ESTUDIANTE</span>
      </header>
      <div className="workspace-body">
        <aside className="workspace-sidebar">
          <button className="sidebar-toggle" type="button" aria-label={isCollapsed ? 'Expandir menú' : 'Contraer menú'} aria-expanded={!isCollapsed} onClick={() => setIsCollapsed(!isCollapsed)}><Icon name="chevron" size={17} /></button>
          <Navigation activeRoute={activeRoute} />
          <div className="sidebar-user">
            <span className="user-avatar">BS</span>
            <span className="user-copy"><strong>Bruno Salazar</strong><small>Estudiante</small></span>
            <a href="#/role">Salir</a>
          </div>
        </aside>
        <main className="workspace-content">{children}</main>
      </div>
    </div>
  )
}

export default AppLayout
