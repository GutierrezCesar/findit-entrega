import { useEffect, useRef, useState } from 'react'
import { campusItems } from '../data/items'
import { conversationForItem } from '../data/conversations'
import { gestionIncidentes } from '../features/incidentes/contexto.js'

const estudianteActual = { id: 'bruno-salazar', rol: 'STUDENT', estado: 'ACTIVE', nombre: 'Bruno Salazar' }

function idMensaje(itemId, mensaje, index) {
  return mensaje.id || `msg-${itemId}-${index}`
}

function PrivateChatPage({ itemId, messages, onSendMessage, onClose }) {
  const item = campusItems.find((candidate) => candidate.id === itemId)
  const closeButton = useRef(null)
  const [reportandoId, setReportandoId] = useState(null)
  const [motivo, setMotivo] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const [okId, setOkId] = useState('')
  const gestion = gestionIncidentes(estudianteActual)
  useEffect(() => {
    if (!item) return
    const opener = document.activeElement
    closeButton.current?.focus()
    return () => { if (opener?.isConnected) opener.focus() }
  }, [item])
  if (!item) return null
  const conversation = conversationForItem(item)
  const initialMessage = item.type === 'Perdido'
    ? `Hola, ${conversation.participant.split(' ')[0]}. Creo que encontré tu objeto. ¿Sigues buscándolo?`
    : `Hola, ${conversation.participant.split(' ')[0]}. Creo que el objeto que publicaste es mío. ¿Todavía lo tienes?`
  const hasSentInitialMessage = messages.length > 0
  const visibles = (hasSentInitialMessage ? messages : [{ author: 'Bruno Salazar', content: initialMessage }])
    .map((m, index) => ({ ...m, _id: idMensaje(item.id, m, index) }))
  const chatId = `chat-${item.id}`

  function abrirFormulario(messageId) {
    setReportandoId(messageId)
    setMotivo('')
    setError('')
  }
  function cerrarFormulario() {
    setReportandoId(null)
    setMotivo('')
    setError('')
  }

  async function confirmarReporte(messageId) {
    const texto = motivo.trim()
    if (!texto) { setError('Describe el motivo antes de enviar el reporte.'); return }
    setEnviando(true)
    setError('')
    try {
      await gestion.reportarMensaje({ chatId, messageId, motivo: texto, avisoId: item.id, autorId: estudianteActual.id })
      setOkId(messageId)
      cerrarFormulario()
    } catch (e) {
      setError(e.message || 'No se pudo enviar el reporte.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="chat-widget" role="dialog" aria-modal="false" aria-label={`Chat con ${conversation.participant}`} onKeyDown={event => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onClose() }
    }}>
      <header className="chat-widget-header">
        <span className="chat-widget-avatar" aria-hidden="true">{conversation.initials}</span>
        <div className="chat-widget-person">
          <strong>{conversation.participant}</strong>
          <small>{item.title} · {item.id}</small>
        </div>
        <button ref={closeButton} className="chat-widget-close" type="button" aria-label="Cerrar chat" onClick={onClose}>×</button>
      </header>
      <div className="chat-widget-content">
        <h2>Conversación</h2>
        {visibles.map((message) => (
          <div className="chat-widget-bubble" key={message._id}>
            <p>{message.content}</p>
            {message.author !== estudianteActual.nombre && <div className="chat-message-actions">
              {okId === message._id ? <span className="chat-report-sent">Reportado</span>
                : <button type="button" className="chat-report-link" onClick={() => abrirFormulario(message._id)}>Reportar</button>}
            </div>}
            {reportandoId === message._id && (
              <div className="chat-report-form">
                <label className="chat-report-label" htmlFor={`motivo-${message._id}`}>Motivo del reporte</label>
                <textarea id={`motivo-${message._id}`} className="chat-report-input" rows="3" value={motivo}
                  onChange={(e) => setMotivo(e.target.value)} placeholder="Describe el problema" />
                {error && <p className="chat-report-error" role="alert">{error}</p>}
                <div className="chat-report-actions">
                  <button type="button" className="button button-outline" onClick={cerrarFormulario} disabled={enviando}>Cancelar</button>
                  <button type="button" className="button button-primary" onClick={() => confirmarReporte(message._id)} disabled={enviando}>{enviando ? 'Enviando…' : 'Confirmar'}</button>
                </div>
              </div>
            )}
          </div>
        ))}
        <button
          className="chat-widget-send"
          type="button"
          disabled={hasSentInitialMessage}
          onClick={() => onSendMessage(item.id, { id: `msg-${item.id}-0`, author: 'Bruno Salazar', content: initialMessage })}
        >
          {hasSentInitialMessage ? 'Mensaje enviado' : 'Enviar mensaje'}
        </button>
      </div>
    </section>
  )
}

export default PrivateChatPage
