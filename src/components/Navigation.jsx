const links = [
  { href: '#/home', label: 'Home', route: 'home' },
  { href: '#/new', label: 'Publicar un objeto', route: 'new' },
  { href: '#/my-publications', label: 'Mis publicaciones', route: 'my-publications' },
  { href: '#/chats', label: 'Chats', route: 'chats' },
  { href: '#/profile', label: 'Mi perfil', route: 'profile' },
]

function Navigation({ activeRoute }) {
  return (
    <nav className="sidebar-navigation" aria-label="Mi espacio">
      <div className="sidebar-nav-heading">MI ESPACIO</div>
      {links.map((link) => (
        <a
          aria-current={activeRoute === link.route ? 'page' : undefined}
          className={`sidebar-link${activeRoute === link.route ? ' is-active' : ''}`}
          href={link.href}
          key={link.route}
        >
          {link.label}
        </a>
      ))}
      <button type="button" className="sidebar-problem" disabled><span aria-hidden="true">ⓘ</span> Reportar un problema</button>
    </nav>
  )
}

export default Navigation
