import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Field from '../components/Field'
import { ImagenLocal } from '../features/fotos/FotoAviso'
import { crearGestionIncidentes } from '../features/incidentes/incidentes.js'
import AdminLayout from '../layouts/AdminLayout'
import { adminNavigation } from '../layouts/adminNavigation.js'

const fecha = new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Lima' })

function Encabezado({ children }) {
  const titulo = useRef(null)
  useEffect(() => { titulo.current?.focus() }, [])
  return <header className="admin-heading"><h1 tabIndex={-1} ref={titulo}>{children}</h1></header>
}

function Estado({ incidente }) {
  const atendido = incidente.estado === 'ATTENDED'
  return <span className={'admin-status ' + (atendido ? 'admin-status-success' : 'admin-status-warning')}>
    {atendido ? 'Atendido' : 'Pendiente'}
  </span>
}

function Momento({ valor }) {
  return <time dateTime={valor}>{fecha.format(new Date(valor))}</time>
}

function Evidencia({ adaptador, ruta }) {
  const [imagen, setImagen] = useState(null)
  const [intento, setIntento] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    adaptador.descargarEvidencia(ruta, controller.signal).then(
      archivo => { if (!controller.signal.aborted) setImagen({ archivo, intento }) },
      () => { if (!controller.signal.aborted) setImagen({ error: true, intento }) },
    )
    return () => controller.abort()
  }, [adaptador, ruta, intento])
  if (imagen?.intento !== intento) return <p role="status">Cargando captura…</p>
  if (imagen.error) return <p role="alert">No se pudo cargar la captura. <button type="button"
    className="admin-button" onClick={() => setIntento(i => i + 1)}>Reintentar</button></p>
  return <ImagenLocal archivo={imagen.archivo} descripcion="Captura adjunta al incidente" />
}

function Bandeja({ lista }) {
  if (!lista.length) return <p className="admin-feedback" role="status">No hay incidentes reportados.</p>
  return <ul className="admin-profile-list" aria-label="Incidentes">
    <li className="admin-list-labels" aria-hidden="true"><span>Reporte</span><span>Estado</span><span>Acción</span></li>
    {lista.map(incidente => <li className="admin-profile-row" key={incidente.id}>
      <div className="admin-identity"><div><strong>{incidente.motivo}</strong><small><Momento valor={incidente.creadoEn} /></small></div></div>
      <Estado incidente={incidente} />
      <a className="admin-button" href={'#/admin/incidentes?incidente=' + encodeURIComponent(incidente.id)}>Revisar</a>
    </li>)}
  </ul>
}

function Detalle({ inicial, gestion, adaptador, onCambio }) {
  const [incidente, setIncidente] = useState(inicial)
  const [resultado, setResultado] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [requiereConsulta, setRequiereConsulta] = useState(false)

  async function consultarEstado() {
    if (guardando) return
    setGuardando(true)
    try {
      const actual = await gestion.consultar(inicial.id)
      setIncidente(actual)
      setRequiereConsulta(false)
      setError('')
      if (actual.estado === 'ATTENDED') {
        setMensaje('El comité ya registró el resultado que se muestra a continuación.')
        onCambio()
      }
    } catch (fallo) {
      setError(fallo.message)
    } finally {
      setGuardando(false)
    }
  }

  async function atender(event) {
    event.preventDefault()
    if (guardando) return
    setGuardando(true)
    setError('')
    try {
      const actual = await gestion.atender({ id: incidente.id, resultado })
      setIncidente(actual)
      setMensaje('Resultado registrado. El incidente quedó atendido.')
      onCambio()
    } catch (fallo) {
      if (fallo.codigo === 'YA_ATENDIDO' && fallo.incidente) {
        setIncidente(fallo.incidente)
        onCambio()
      }
      if (['ESTADO_DESCONOCIDO', 'CAPTURA_PENDIENTE', 'SIN_PERMISO', 'NO_ENCONTRADO'].includes(fallo.codigo)) {
        setRequiereConsulta(true)
      }
      setError(fallo.message)
    } finally {
      setGuardando(false)
    }
  }

  if (requiereConsulta) return <>
    <p className="admin-feedback admin-error" role="alert">{error}</p>
    <button type="button" className="admin-button" disabled={guardando} onClick={consultarEstado}>
      {guardando ? 'Consultando…' : 'Volver a consultar'}
    </button>
  </>

  const contexto = incidente.contexto
  return <>
    <div className="admin-identity"><Estado incidente={incidente} /><Momento valor={incidente.creadoEn} /></div>
    <section className="admin-detail-section"><h2>Motivo reportado</h2><p>{incidente.motivo}</p></section>
    {contexto && <section className="admin-detail-section">
      <h2>Mensaje reportado</h2>
      <p>Aviso: {contexto.tituloAviso}</p>
      <blockquote>{contexto.mensaje}</blockquote>
      {contexto.remitenteId && <a className="admin-button" href={'#/admin/usuarios?perfil=' + encodeURIComponent(contexto.remitenteId)}>Ver perfil del remitente</a>}
    </section>}
    <section className="admin-detail-section"><h2>Evidencia</h2>
      {incidente.evidencia ? <Evidencia key={incidente.evidencia} adaptador={adaptador} ruta={incidente.evidencia} />
        : <p>Sin captura adjunta.</p>}
    </section>
    <section className="admin-detail-section">
      <h2>Resultado</h2>
      {error && <p role="alert" className="admin-feedback admin-error">{error}</p>}
      {mensaje && <p role="status" className="admin-feedback admin-success">{mensaje}</p>}
      {incidente.estado === 'ATTENDED'
        ? <><p>{incidente.resultado}</p><small>Atendido el <Momento valor={incidente.atendidoEn} /></small></>
        : <form onSubmit={atender}>
          <Field as="textarea" id="resultado-incidente" label="Registra el resultado de la revisión" rows={3}
            value={resultado} required disabled={guardando} onChange={event => setResultado(event.target.value)} />
          <button type="submit" className="admin-button admin-primary" disabled={guardando}>{guardando ? 'Guardando…' : 'Registrar resultado'}</button>
        </form>}
    </section>
  </>
}

function Vista({ gestion, adaptador, incidentId, revision, onCambio }) {
  const [consulta, setConsulta] = useState(null)
  const [intento, setIntento] = useState(0)
  useEffect(() => {
    let activa = true
    const lectura = incidentId ? gestion.consultar(incidentId) : gestion.listar()
    lectura.then(
      valor => { if (activa) setConsulta({ valor, intento, revision }) },
      fallo => { if (activa) setConsulta({ error: fallo.message, intento, revision }) },
    )
    return () => { activa = false }
  }, [gestion, incidentId, intento, revision])

  const cargando = consulta?.intento !== intento || consulta.revision !== revision
  return <>
    {incidentId && <a className="admin-back" href="#/admin/incidentes">← Volver a la bandeja</a>}
    <Encabezado>{incidentId ? 'Detalle del incidente' : 'Bandeja de incidentes'}</Encabezado>
    <div className={incidentId ? 'admin-panel admin-detail' : 'admin-panel'}>
      {cargando ? <p className="admin-feedback" role="status">Cargando…</p>
        : consulta.error ? <><p className="admin-feedback admin-error" role="alert">{consulta.error}</p>
          <button className="admin-button" onClick={() => setIntento(i => i + 1)}>Reintentar</button></>
        : incidentId ? <Detalle inicial={consulta.valor} gestion={gestion} adaptador={adaptador} onCambio={onCambio} />
        : <Bandeja lista={consulta.valor} />}
    </div>
  </>
}

export default function AdminIncidentsPage({ actor, adaptador, incidentId, onSignOut, sessionError }) {
  const gestion = useMemo(() => crearGestionIncidentes(adaptador, actor), [adaptador, actor])
  const [revision, setRevision] = useState(0)
  const actualizar = useCallback(() => setRevision(i => i + 1), [])
  return <AdminLayout navigation={adminNavigation('incidentes', Boolean(incidentId))} onSignOut={onSignOut}>
    {sessionError && <p className="admin-feedback admin-error" role="alert">{sessionError}</p>}
    <Vista key={incidentId || 'bandeja'} incidentId={incidentId} gestion={gestion} adaptador={adaptador}
      revision={incidentId ? 0 : revision} onCambio={actualizar} />
  </AdminLayout>
}
