import AuthShell from '../components/AuthShell'
import Icon from '../components/Icon'

function RoleSelectionPage() {
  return (
    <AuthShell className="role-page">
      <div className="role-content">
        <h2>¿Cómo quieres ingresar?</h2>
        <p>Elige el acceso que corresponde a tu cuenta.</p>
        <div className="role-options">
          <a className="role-option role-option-primary" href="#/login?role=student">
            <span className="role-icon"><Icon name="cap" /></span>
            <span className="role-text"><strong>Estudiante</strong><small>Busca, publica y recupera tus objetos.</small></span>
            <Icon name="arrow" size={20} />
          </a>
          <a className="role-option" href="#/login?role=admin">
            <span className="role-icon role-icon-outline"><Icon name="shield" /></span>
            <span className="role-text"><strong>Administrador</strong><small>Consulta el registro y atiende incidentes.</small></span>
            <Icon name="arrow" size={20} />
          </a>
        </div>
      </div>
    </AuthShell>
  )
}

export default RoleSelectionPage
