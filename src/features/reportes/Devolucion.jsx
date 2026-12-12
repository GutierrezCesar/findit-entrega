import { useEffect, useRef, useState } from 'react'

function resumen(estado) {
  if (estado.unavailable) return 'La devolución ya no está disponible en este chat.'
  if (estado.recovered) return 'Recuperado. Ambas personas confirmaron la devolución.'
  if (estado.delivered) return 'Entrega confirmada. Falta confirmar la recepción.'
  if (estado.received) return 'Recepción confirmada. Falta confirmar la entrega.'
  return 'Sin confirmaciones. Confirma solo cuando se haya devuelto el objeto.'
}

export default function Devolucion({ servicio, usuario, aviso, chat }) {
  const [estado, setEstado] = useState(null)
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [revision, setRevision] = useState(0)
  const vigente = useRef(false)
  const bloqueo = useRef(false)

  useEffect(() => {
    vigente.current = true
    return () => { vigente.current = false }
  }, [])

  useEffect(() => {
    if (ocupado) return
    let activo = true
    let timer
    async function consultar() {
      try {
        const datos = await servicio.entrega(aviso, chat)
        if (!activo || bloqueo.current) return
        setEstado(datos)
        setError('')
        if (!datos.recovered) timer = setTimeout(consultar, 3000)
      } catch {
        if (activo && !bloqueo.current) {
          setEstado(null)
          setError('No se pudo consultar la devolución.')
        }
      }
    }
    consultar()
    return () => { activo = false; clearTimeout(timer) }
  }, [servicio, aviso, chat, ocupado, revision])

  async function confirmar() {
    if (bloqueo.current || !estado) return
    bloqueo.current = true
    setOcupado(true)
    setEstado(null)
    try {
      const accion = await servicio.iniciarOperacion(usuario, () => vigente.current)
      await accion.confirmarEntrega(aviso, chat, estado.my_action)
    } catch {
      if (vigente.current) setError('No se pudo verificar la confirmación. Consulta el estado antes de repetirla.')
    } finally {
      bloqueo.current = false
      if (vigente.current) {
        setOcupado(false)
        setRevision(n => n + 1)
      }
    }
  }

  const entrega = estado?.my_action === 'DELIVERED'
  const confirmado = entrega ? estado?.delivered : estado?.received
  return <section className="find32-entrega" aria-label="Devolución">
    <h3>Devolución</h3>
    <p role="status">{estado ? resumen(estado) : error || 'Consultando devolución…'}</p>
    {error && <button type="button" className="button button-outline" onClick={() => setRevision(n => n + 1)}>Actualizar estado</button>}
    {estado && !estado.unavailable && !estado.recovered && !confirmado &&
      <button type="button" className="button button-primary" onClick={confirmar} disabled={ocupado}>
        {entrega ? 'Marcar entregado' : 'Marcar recibido'}
      </button>}
  </section>
}
