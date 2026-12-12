import { useId, useRef, useState, useSyncExternalStore } from 'react'
import Brand from '../components/Brand'
import Icon from '../components/Icon'
import AdminSidebar from './AdminSidebar'
import './admin.css'

const desktopQuery = '(min-width: 56rem)'

function subscribeToDesktop(notify) {
  const media = window.matchMedia(desktopQuery)
  media.addEventListener('change', notify)
  return () => media.removeEventListener('change', notify)
}

const isDesktop = () => window.matchMedia(desktopQuery).matches

function MobileAdminDrawer({ navigation, onSignOut }) {
  const drawerId = useId()
  const drawer = useRef(null)
  const [open, setOpen] = useState(false)

  function closeDrawer() {
    drawer.current.close()
    setOpen(false)
  }

  function keepFocusInside(event) {
    if (event.key !== 'Tab') return
    const focusable = event.currentTarget.querySelectorAll('button:not(:disabled), a[href]')
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    const boundary = event.shiftKey ? first : last
    if (document.activeElement === boundary) {
      event.preventDefault()
      const next = event.shiftKey ? last : first
      next.focus()
    }
  }

  return (
    <>
      <button type="button" className="admin-button admin-mobile-menu"
        aria-label="Abrir menú administrativo" aria-haspopup="dialog"
        aria-expanded={open} aria-controls={drawerId} onClick={() => {
          drawer.current.showModal()
          setOpen(true)
        }}>
        <Icon name="menu" size={22} />
      </button>
      <dialog id={drawerId} ref={drawer} className="admin-drawer" aria-label="Menú administrativo"
        onCancel={(event) => { event.preventDefault(); closeDrawer() }}
        onClick={(event) => { if (event.target === event.currentTarget) closeDrawer() }}
        onKeyDown={keepFocusInside}>
        <AdminSidebar navigation={navigation} onClose={closeDrawer} onSelect={closeDrawer}
          onSignOut={onSignOut && ((event) => { closeDrawer(); onSignOut(event) })} />
      </dialog>
    </>
  )
}

export default function AdminLayout({ children, navigation, onSignOut }) {
  const [collapsed, setCollapsed] = useState(false)
  const desktop = useSyncExternalStore(subscribeToDesktop, isDesktop)
  const hasNavigation = navigation.length > 0

  return (
    <div className={`admin-shell${collapsed ? ' admin-shell-collapsed' : ''}`}>
      <header className="admin-topbar">
        {!desktop && hasNavigation && <MobileAdminDrawer navigation={navigation} onSignOut={onSignOut} />}
        <Brand href={hasNavigation ? navigation[0].href : '#/role'} />
        <span className="admin-context">Administración del campus</span>
      </header>
      {desktop && hasNavigation && (
        <AdminSidebar
          navigation={navigation}
          collapsed={collapsed}
          onToggle={() => setCollapsed((value) => !value)}
          onSignOut={onSignOut}
        />
      )}
      <main className="admin-main">{children}</main>
    </div>
  )
}
