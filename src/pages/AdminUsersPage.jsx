import { useEffect, useMemo, useRef, useState } from 'react'
import AdminLayout from '../layouts/AdminLayout'
import { adminNavigation } from '../layouts/adminNavigation.js'
import Field from '../components/Field'
import Icon from '../components/Icon'
import { crearGestionUsuarios } from '../features/usuarios/usuarios.js'

const registry = '#/admin/usuarios'
const profileLink = (id) => `${registry}?perfil=${encodeURIComponent(id)}`
const initials = (name) => name.split(' ').slice(0, 2).map((part) => part[0]).join('')

function PageHeading({ title, description }) {
  const heading = useRef(null)
  useEffect(() => heading.current?.focus(), [title])
  return (
    <header className="admin-heading">
      <h1 tabIndex={-1} ref={heading}>{title}</h1>
      {description && <p>{description}</p>}
    </header>
  )
}

function StatusBadge({ status }) {
  const suspended = status === 'SUSPENDED'
  return <span className={`admin-status ${suspended ? 'admin-status-warning' : 'admin-status-success'}`}>
    {suspended ? 'Suspendida' : 'Activa'}
  </span>
}

function Confirmation({ title, description, label, danger, pending, error, onClose, onConfirm }) {
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      className="admin-dialog"
      aria-labelledby="admin-dialog-title"
      aria-describedby="admin-dialog-description"
      onCancel={(event) => { event.preventDefault(); if (!pending) onClose() }}
    >
      <div className="admin-dialog-content" aria-busy={pending}>
        <h2 id="admin-dialog-title">{title}</h2>
        <p id="admin-dialog-description">{description}</p>
        {error && <p className="admin-feedback admin-error" role="alert">{error}</p>}
        <div className="admin-actions">
          <button type="button" className="admin-button" onClick={onClose} disabled={pending} autoFocus>Cancelar</button>
          <button type="button" className={`admin-button ${danger ? 'admin-danger' : 'admin-primary'}`} onClick={onConfirm} disabled={pending}>
            {pending ? 'Guardando…' : label}
          </button>
        </div>
      </div>
    </dialog>
  )
}

function StudentRegistry({ query, onQuery, profiles }) {
  return (
    <>
      <PageHeading title="Registro de estudiantes" description="Consulta las cuentas del campus y revisa su estado de acceso." />
      <div className="admin-panel">
        <div className="admin-toolbar" role="search">
          <div className="admin-search-field">
            <Field id="admin-search" label="Buscar estudiantes" type="search" value={query}
              placeholder="Buscar por nombre" onChange={(event) => onQuery(event.target.value)} />
            <span className="admin-search-icon"><Icon name="search" size={18} /></span>
          </div>
          {query && <button type="button" className="admin-button" onClick={() => onQuery('')}>Limpiar</button>}
        </div>
        {profiles === null ? <p className="admin-feedback" role="status">Cargando estudiantes…</p>
          : profiles.length === 0 ? <p className="admin-feedback" role="status">
            {query.trim() ? 'No encontramos estudiantes con ese nombre.' : 'El registro está vacío.'}
          </p> : (
            <>
              <p className="admin-results" role="status">{profiles.length} {profiles.length === 1 ? 'estudiante' : 'estudiantes'}</p>
              <ul className="admin-profile-list" aria-label="Estudiantes">
                <li className="admin-list-labels" aria-hidden="true"><span>Estudiante</span><span>Estado de acceso</span><span>Ficha</span></li>
                {profiles.map((profile) => (
                  <li className="admin-profile-row" key={profile.id}>
                    <div className="admin-identity">
                      <span className="admin-avatar" aria-hidden="true">{initials(profile.nombre)}</span>
                      <strong>{profile.nombre}</strong>
                    </div>
                    <StatusBadge status={profile.estado} />
                    <a className="admin-button" href={profileLink(profile.id)} aria-label={`Ver ficha de ${profile.nombre}`}>
                      Ver ficha <Icon name="arrow" size={16} />
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
      </div>
    </>
  )
}

function StudentDetail({ data, showIncident, onAction, feedback }) {
  const { perfil: profile, incidente: incident } = data
  const ficha = profileLink(profile.id)
  return (
    <>
      <a className="admin-back" href={showIncident ? ficha : registry}>
        <Icon name="chevron" size={18} />{showIncident ? 'Volver a la ficha' : 'Volver al registro'}
      </a>
      <PageHeading title={showIncident ? 'Incidente asociado' : profile.nombre}
        description={showIncident ? 'Contexto del reporte disponible para el comité.' : 'Ficha de estudiante'} />
      {feedback && <p className="admin-feedback admin-success" role="status">{feedback}</p>}
      <div className="admin-panel admin-detail">
        <div className="admin-identity">
          <span className="admin-avatar" aria-hidden="true">{initials(profile.nombre)}</span>
          <div><h2>{showIncident ? profile.nombre : 'Estado de la cuenta'}</h2><small>Acceso de estudiante</small></div>
          <StatusBadge status={profile.estado} />
        </div>
        {showIncident ? (
          <section className="admin-detail-section">
            <h2>Detalles del reporte</h2>
            <p>{incident?.descripcion ?? 'Este perfil no tiene un incidente asociado.'}</p>
            {incident && profile.estado !== 'SUSPENDED' && (
              <button className="admin-button admin-danger-soft" type="button" onClick={() => onAction('suspender')}>
                Suspender cuenta
              </button>
            )}
          </section>
        ) : (
          <>
            <section className="admin-detail-section">
              <h2>Incidente asociado</h2>
              {incident
                ? <a className="admin-button" href={`${ficha}&vista=incidente`}>Ver incidente <Icon name="arrow" size={16} /></a>
                : <p>Este perfil no tiene un incidente asociado.</p>}
            </section>
            <section className="admin-detail-section">
              <h2>Recuperación de acceso</h2>
              <p>La solicitud de recuperación conserva el estado de la cuenta.</p>
              <button className="admin-button admin-primary" type="button" onClick={() => onAction('recuperar')}>
                <Icon name="mail" size={17} /> Solicitar recuperación
              </button>
            </section>
          </>
        )}
      </div>
    </>
  )
}

function AdminUsersView({ gestion, profileId, showIncident, query, setQuery, revision, onSuspend }) {
  const [load, setLoad] = useState(null)
  const [retry, setRetry] = useState(0)
  const [action, setAction] = useState(null)
  const [pending, setPending] = useState(false)
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState(null)
  const submitting = useRef(false)

  const loadKey = JSON.stringify([profileId ? '' : query, retry])
  const current = load?.key === loadKey ? load : null

  useEffect(() => {
    let obsolete = false
    const request = profileId ? gestion.consultarFicha(profileId) : gestion.buscarPerfiles(query)
    request.then(
      (data) => { if (!obsolete) setLoad({ key: loadKey, data }) },
      (error) => { if (!obsolete) setLoad({ key: loadKey, error: error.message }) },
    )
    return () => { obsolete = true }
  }, [gestion, loadKey, profileId, query, revision])

  function openAction(type) {
    setActionError('')
    setAction(type)
  }

  async function confirm() {
    if (submitting.current || !action || !current?.data) return
    submitting.current = true
    setPending(true)
    setActionError('')
    try {
      if (action === 'suspender') {
        await gestion.suspender({
          idPerfil: profileId, idIncidente: current.data.incidente?.id, confirmada: true,
        })
        // Invalidate the shared data without putting this view's old read into another view.
        onSuspend()
        setNotice('Cuenta suspendida. El registro ya refleja el cambio.')
      } else {
        await gestion.solicitarRecuperacion(profileId)
        setNotice('Solicitud de recuperación registrada. El estado de la cuenta se conserva.')
      }
      setAction(null)
    } catch (error) {
      setActionError(error.message)
    } finally {
      submitting.current = false
      setPending(false)
    }
  }

  const dialogVisible = action && current?.data
  return (
    <>
      {current?.error ? (
        <>
          <PageHeading title={profileId ? 'Ficha de estudiante' : 'Registro de estudiantes'} />
          <p className="admin-feedback admin-error" role="alert">{current.error}</p>
          <div className="admin-actions">
            <button type="button" className="admin-button" onClick={() => setRetry((value) => value + 1)}>Reintentar</button>
            {profileId && <a className="admin-button" href={registry}>Volver al registro</a>}
          </div>
        </>
      ) : profileId ? (
        current ? <StudentDetail data={current.data} showIncident={showIncident}
          onAction={openAction} feedback={notice} />
          : <p className="admin-feedback" role="status">Cargando ficha…</p>
      ) : <StudentRegistry query={query} onQuery={setQuery} profiles={current?.data ?? null} />}
      {dialogVisible && (
        <Confirmation
          title={action === 'suspender' ? 'Confirmar suspensión' : 'Confirmar solicitud de recuperación'}
          description={action === 'suspender'
            ? `${current.data.perfil.nombre} perderá el acceso a las funciones de estudiante.`
            : `Se solicitará un correo de recuperación para ${current.data.perfil.nombre}.`}
          label={action === 'suspender' ? 'Suspender cuenta' : 'Solicitar recuperación'}
          danger={action === 'suspender'}
          pending={pending}
          error={actionError}
          onClose={() => setAction(null)}
          onConfirm={confirm}
        />
      )}
    </>
  )
}

export default function AdminUsersPage({ actor, profileId, showIncident, onSignOut, adaptador, sessionError }) {
  const [query, setQuery] = useState('')
  const [revision, setRevision] = useState(0)
  const gestion = useMemo(() => crearGestionUsuarios(adaptador, actor), [actor, adaptador])

  const navigation = adminNavigation('usuarios', Boolean(profileId))
  // Key only the view so history discards its transient state and keeps the shell and search mounted.
  return (
    <AdminLayout navigation={navigation} onSignOut={onSignOut}>
      {sessionError && <p className="admin-feedback admin-error" role="alert">{sessionError}</p>}
      <AdminUsersView
        key={JSON.stringify([profileId, showIncident])}
        gestion={gestion}
        profileId={profileId}
        showIncident={showIncident}
        query={query}
        setQuery={setQuery}
        revision={revision}
        onSuspend={() => setRevision((value) => value + 1)}
      />
    </AdminLayout>
  )
}
