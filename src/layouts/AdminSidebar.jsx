import { useId } from 'react'
import Icon from '../components/Icon'

export default function AdminSidebar({ navigation, collapsed = false, onToggle, onSignOut, onClose, onSelect }) {
  const navigationId = useId()
  const toggleLabel = collapsed ? 'Expandir menú' : 'Colapsar menú'

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-heading">
        <p className="admin-nav-title">Gestión del campus</p>
        {onClose ? (
          <button type="button" className="admin-button admin-sidebar-toggle" aria-label="Cerrar menú administrativo"
            onClick={onClose}>
            <Icon name="close" size={20} />
          </button>
        ) : onToggle && <button
          type="button"
          className="admin-button admin-sidebar-toggle"
          aria-expanded={!collapsed}
          aria-controls={navigationId}
          aria-label={toggleLabel}
          title={toggleLabel}
          onClick={onToggle}
        >
          <Icon name="chevron" size={18} />
        </button>}
      </div>
      <nav className="admin-nav" id={navigationId} aria-label="Administración">
        {navigation.map(({ href, label, icon, current }) => (
          <a className="admin-sidebar-action" href={href} key={href}
            aria-label={label} aria-current={current || undefined} onClick={onSelect}>
            <Icon name={icon} size={19} />
            <span className="admin-sidebar-label">{label}</span>
            <span className="admin-sidebar-tooltip" aria-hidden="true">{label}</span>
          </a>
        ))}
      </nav>
      <div className="admin-sidebar-footer">
        <div className="admin-account">
          <span className="admin-avatar"><Icon name="shield" size={19} /></span>
          <div className="admin-account-text"><strong>Comité del campus</strong><small>Sesión administrativa</small></div>
        </div>
        {onSignOut && (
          <a className="admin-sidebar-action admin-sign-out" href="#/role"
            onClick={onSignOut} aria-label="Cerrar sesión">
            <Icon name="logout" size={19} />
            <span className="admin-sidebar-label">Cerrar sesión</span>
            <span className="admin-sidebar-tooltip" aria-hidden="true">Cerrar sesión</span>
          </a>
        )}
      </div>
    </aside>
  )
}
