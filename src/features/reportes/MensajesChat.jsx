import { useEffect, useRef, useState } from 'react'
import Field from '../../components/Field'
import { elegirFoto, limitesFoto } from '../fotos/foto.mjs'

function FormularioReporte({ mensaje, idChat, usuarioId, servicio, rechazoConfirmado, alCerrar }) {
  const [motivo, setMotivo] = useState('')
  const [captura, setCaptura] = useState(null)
  const [caso, setCaso] = useState(null)
  const [estado, setEstado] = useState('consultando')
  const [error, setError] = useState('')
  const [consulta, setConsulta] = useState(0)
  const montado = useRef(true)
  const bloqueo = useRef(false)
  const entradaCaptura = useRef(null)
  const campoMotivo = useRef(null)

  function mostrarCaso(guardado) {
    setCaso(guardado)
    if (guardado) setMotivo(guardado.description)
    setEstado('listo')
  }

  useEffect(() => {
    let activo = true
    async function abrir() {
      try {
        const operacion = await servicio.iniciarOperacion(usuarioId, () => activo)
        const guardado = await operacion.consultarReporte(idChat, mensaje.id)
        if (activo) mostrarCaso(guardado)
      } catch (fallo) {
        if (activo) { setError(fallo.message); setEstado('incierto') }
      }
    }
    abrir()
    return () => { activo = false }
  }, [servicio, usuarioId, idChat, mensaje.id, consulta])

  useEffect(() => {
    if (estado === 'listo' && !caso) campoMotivo.current?.focus()
  }, [estado, caso])

  const ocupado = estado === 'enviando' || estado === 'consultando'

  function comprobar() {
    setEstado('consultando')
    setError('')
    setConsulta(actual => actual + 1)
  }

  useEffect(() => { montado.current = true; return () => { montado.current = false } }, [])

  async function confirmar(evento) {
    evento.preventDefault()
    if (bloqueo.current || ocupado || estado !== 'listo') return
    bloqueo.current = true
    setError('')
    let guardado = caso
    let idConfirmado
    try {
      if (captura) elegirFoto([captura], limitesFoto)
      setEstado('enviando')
      const operacion = await servicio.iniciarOperacion(usuarioId, () => montado.current)
      if (!guardado) {
        idConfirmado = await operacion.reportarMensaje(idChat, mensaje.id, motivo.trim(), captura)
        guardado = await operacion.consultarReporte(idChat, mensaje.id)
        if (!guardado || guardado.id !== idConfirmado) throw Error('No se pudo confirmar el reporte.')
        mostrarCaso(guardado)
      }
      if (guardado.evidence_pending) {
        if (!captura) return
        setEstado('enviando')
        await operacion.adjuntarCaptura(guardado.id, captura)
        alCerrar('Reporte enviado al comité con la captura.')
      } else {
        alCerrar('Reporte enviado al comité.')
      }
    } catch (fallo) {
      if (guardado) {
        setError('El comité recibió el reporte. No se pudo confirmar la subida de la captura. Puedes comprobar el reporte o reintentar la captura.')
        setEstado('listo')
      } else if (!idConfirmado && rechazoConfirmado(fallo)) {
        setError(fallo.message)
        setEstado('listo')
      } else {
        setError('No se pudo confirmar si el comité recibió el reporte. Comprueba su estado para continuar.')
        setEstado('incierto')
      }
    } finally { bloqueo.current = false }
  }

  async function omitir() {
    if (bloqueo.current) return
    bloqueo.current = true
    setEstado('enviando')
    setError('')
    try {
      const operacion = await servicio.iniciarOperacion(usuarioId, () => montado.current)
      await operacion.omitirCaptura(caso.id)
      alCerrar('El comité recibió el reporte. No hay una captura pendiente.')
    } catch (fallo) {
      setError(fallo.message)
      setEstado('incierto')
    } finally { bloqueo.current = false }
  }

  return <form className="find27-form" aria-label="Reportar mensaje" onSubmit={confirmar}
    onKeyDown={evento => {
      if (evento.key === 'Escape') {
        evento.preventDefault()
        evento.stopPropagation()
        if (!ocupado) alCerrar()
      }
    }}>
    <p>{caso ? 'El comité ya recibió este reporte.' : 'El comité recibirá el motivo y este mensaje.'}</p>
    <blockquote>{mensaje.content}</blockquote>
    {estado === 'consultando' && <p role="status">Comprobando reporte…</p>}
    <>
      <Field as="textarea" id="motivo-reporte" label="Motivo del reporte" rows={3} required ref={campoMotivo}
        value={motivo} readOnly={Boolean(caso)} disabled={ocupado || estado === 'incierto'} onChange={evento => setMotivo(evento.target.value)} />
      {caso?.evidence_pending && <p>Queda una captura pendiente. Puedes adjuntar una imagen o continuar sin captura.</p>}
      {(!caso || caso.evidence_pending) && <>
        <Field type="file" id="captura-reporte" ref={entradaCaptura} label="Captura opcional" hint="JPG o PNG, hasta 5 MiB."
          accept="image/jpeg,image/png" disabled={ocupado || estado === 'incierto'}
          onChange={evento => {
            try { setCaptura(elegirFoto(Array.from(evento.target.files), limitesFoto)); setError('') }
            catch (fallo) { evento.target.value = ''; setCaptura(null); setError(fallo.message) }
          }} />
        {captura && <button type="button" className="chat-report-link" disabled={ocupado}
          onClick={() => { entradaCaptura.current.value = ''; setCaptura(null); setError('') }}>Quitar captura</button>}
      </>}
    </>
    {error && <p className="find27-notice" role="alert">{error}</p>}
    <div className="find27-actions">
      <button type="button" className="button button-outline" disabled={estado === 'enviando'} onClick={() => alCerrar()}>{caso || estado === 'incierto' ? 'Cerrar' : 'Cancelar'}</button>
      {estado === 'incierto' || (caso?.evidence_pending && error) ? <button type="button" className="button button-outline" disabled={ocupado} onClick={comprobar}>Comprobar reporte</button> : null}
      {estado !== 'incierto' && (!caso || caso.evidence_pending) && <>
        {caso && <button type="button" className="button button-outline" disabled={ocupado} onClick={omitir}>Continuar sin captura</button>}
        <button type="submit" className="button button-primary" disabled={ocupado || !motivo.trim() || (caso && !captura)}>
          {estado === 'enviando' ? 'Enviando…' : caso ? 'Reintentar captura' : 'Enviar reporte'}
        </button>
      </>}
    </div>
  </form>
}

export default function MensajesChat({ mensajes, cargando, usuarioId, idChat, servicio, rechazoConfirmado }) {
  const [seleccionado, seleccionar] = useState(null)
  const [confirmacion, setConfirmacion] = useState('')
  const [reportados, setReportados] = useState({})
  const disparador = useRef(null)
  const avisoEnviado = useRef(null)

  useEffect(() => {
    if (seleccionado) return
    if (confirmacion) avisoEnviado.current?.focus()
    else disparador.current?.focus()
  }, [seleccionado, confirmacion])

  function cerrar(aviso) {
    if (aviso) {
      setReportados(anteriores => ({ ...anteriores, [seleccionado.id]: true }))
      setConfirmacion(aviso)
    }
    seleccionar(null)
  }

  return <>
    {cargando ? <p role="status">Cargando mensajes…</p> :
      <ol aria-label="Mensajes" aria-live="polite" className="find27-messages">
        {mensajes.map(mensaje => {
          const propio = mensaje.sender_id === usuarioId
          return <li key={mensaje.id} data-sender={propio ? 'self' : 'other'}>
            <strong>{propio ? 'Tú' : 'Otro estudiante'}</strong>
            <p>{mensaje.content}</p>
            {!propio && <button type="button" className="chat-report-link" disabled={Boolean(seleccionado)}
              onClick={evento => { disparador.current = evento.currentTarget; setConfirmacion(''); seleccionar(mensaje) }}>
              {reportados[mensaje.id] ? 'Ver reporte' : 'Reportar mensaje'}
            </button>}
          </li>
        })}
      </ol>}
    {seleccionado && <FormularioReporte mensaje={seleccionado} idChat={idChat} usuarioId={usuarioId} servicio={servicio} rechazoConfirmado={rechazoConfirmado} alCerrar={cerrar} />}
    {confirmacion && <p role="status" tabIndex={-1} ref={avisoEnviado}>{confirmacion}</p>}
  </>
}
