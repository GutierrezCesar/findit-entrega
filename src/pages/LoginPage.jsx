import { useState } from 'react'
import AuthShell from '../components/AuthShell'
import Field from '../components/Field'
import Icon from '../components/Icon'

function LoginPage() {
  const [email, setEmail] = useState('bruno@campus.edu.pe')
  const [password, setPassword] = useState('findit-demo')
  const [notice, setNotice] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    window.location.hash = '#/home'
  }

  return (
    <AuthShell className="login-page">
      <div className="login-content">
        <h2>Ingreso de estudiantes</h2>
        <p className="login-subtitle">Usa tu correo institucional para acceder a FindIt.</p>
        <form className="login-form" onSubmit={handleSubmit}>
          <Field id="email" label="Correo institucional" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required />
          <Field id="password" label="Contraseña" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" minLength={8} required />
          <button className="login-submit" type="submit">Iniciar sesión <Icon name="arrow" size={18} /></button>
        </form>
        <div className="login-links">
          <a href="#/role">Cambiar de perfil</a>
          <button type="button" onClick={() => setNotice('La recuperación de contraseña no está habilitada en esta maqueta.')}>Recuperar contraseña</button>
          <button type="button" onClick={() => setNotice('El registro se definirá en una tarea posterior.')}>Crear cuenta</button>
        </div>
        {notice && <p className="auth-notice" role="status">{notice}</p>}
      </div>
    </AuthShell>
  )
}

export default LoginPage
