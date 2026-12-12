export function adminNavigation(active, nested = false) {
  return [
    { href: '#/admin/usuarios', label: 'Registro', icon: 'cap', current: active === 'usuarios' ? (nested ? 'location' : 'page') : undefined },
    { href: '#/admin/estadisticas', label: 'Estadísticas', icon: 'chart', current: active === 'estadisticas' ? 'page' : undefined },
    { href: '#/admin/incidentes', label: 'Incidentes', icon: 'shield', current: active === 'incidentes' ? (nested ? 'location' : 'page') : undefined },
  ]
}
