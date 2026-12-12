import { useEffect, useRef, useState } from 'react'
import AuthShell from '../components/AuthShell'
import Field from '../components/Field'
import { crearClienteRecuperacion, cerrarSesionRecuperacion, guardarNuevaContrasena, validarRecuperacion } from '../features/auth/recuperacion'
import '../features/auth/recuperacion.css'

export default function PasswordRecoveryPage({ recovery, onExit }) {
  const [client] = useState(() => {
    try { return crearClienteRecuperacion() } catch { return null }
  })
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const lock = useRef(false)
  const verification = useRef(null)
  useEffect(() => {
    let active = true
    verification.current ??= client ? validarRecuperacion(client, recovery.tokens) : Promise.reject(Error('CONFIGURACION'))
    verification.current.then(() => { if (active) setStatus('ready') },
      () => { if (active) setStatus('invalid') })
    return () => { active = false }
  }, [client, recovery])

  async function exit() {
    if (lock.current) return
    lock.current = true; setPending(true); setError('')
    try {
      if (client) {
        await cerrarSesionRecuperacion(client)
      }
      onExit()
    } catch {
      setError('No se pudo cerrar la sesión temporal. Revisa la conexión y vuelve a intentarlo.')
    } finally { lock.current = false; setPending(false) }
  }

  async function submit(event) {
    event.preventDefault()
    if (lock.current) return
    const form = event.currentTarget
    const values = new FormData(form)
    lock.current = true; setPending(true); setError('')
    try {
      await guardarNuevaContrasena(client, values.get('password'), values.get('confirmation'))
      form.reset()
      setStatus('done')
      try { await cerrarSesionRecuperacion(client) }
      catch { setError('Tu contraseña se guardó. Al volver al inicio se reintentará cerrar la sesión temporal.') }
    } catch (error) {
      if (error.message === 'ENLACE_INVALIDO') setStatus('invalid')
      else setError(error.message)
    } finally { lock.current = false; setPending(false) }
  }

  return <AuthShell className="login-page recovery-page">
    <div className="login-content">
      <h2>{status === 'done' ? 'Contraseña actualizada' : status === 'invalid' ? 'Enlace no disponible' : 'Restablecer contraseña'}</h2>
      {status === 'loading' && <p role="status">Comprobando el enlace…</p>}
      {status === 'ready' && <>
        <p className="login-subtitle">Elige una nueva contraseña para tu cuenta de FindIt.</p>
        <form className="login-form" onSubmit={submit}>
          <Field id="recovery-password" name="password" label="Nueva contraseña" aria-describedby="recovery-hint" type="password" autoComplete="new-password" minLength={8} required disabled={pending} />
          <p id="recovery-hint" className="field-hint">Usa al menos 8 caracteres.</p>
          <Field id="recovery-confirmation" name="confirmation" label="Confirmar nueva contraseña" type="password" autoComplete="new-password" minLength={8} required disabled={pending} />
          <button className="login-submit" disabled={pending}>{pending ? 'Guardando…' : 'Guardar contraseña'}</button>
        </form>
      </>}
      {status === 'invalid' && <p className="login-subtitle" role="alert">El enlace es inválido, ya fue utilizado o venció. Solicita al comité un nuevo correo de recuperación.</p>}
      {status === 'done' && <p className="login-subtitle" role="status">Ya puedes iniciar sesión con tu nueva contraseña. Si tu cuenta está suspendida, comunícate con el comité; el cambio no la reactiva.</p>}
      {error && <p className="auth-notice" role="alert">{error}</p>}
      {status !== 'loading' && <div className="login-links"><button type="button" disabled={pending} onClick={exit}>Volver al inicio de sesión</button></div>}
    </div>
  </AuthShell>
}
