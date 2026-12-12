import { useEffect, useRef, useState } from 'react'

export function ImagenLocal({ archivo, descripcion }) {
  const imagen = useRef(null)
  useEffect(() => {
    const url = URL.createObjectURL(archivo)
    imagen.current.src = url
    return () => URL.revokeObjectURL(url)
  }, [archivo])
  return <img className="find30-foto" ref={imagen} alt={descripcion} />
}

export default function FotoAviso({ ruta, titulo, service }) {
  const [resultado, setResultado] = useState(null)
  const [intento, setIntento] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    service.descargarFoto(ruta, controller.signal).then(archivo => {
      if (!controller.signal.aborted) setResultado({ archivo, intento, ruta })
    }).catch(() => {
      if (!controller.signal.aborted) setResultado({ error: true, intento, ruta })
    })
    return () => controller.abort()
  }, [ruta, service, intento])
  if (resultado?.ruta !== ruta || resultado.intento !== intento) return <p role="status">Cargando foto…</p>
  if (resultado.error) return <p>La foto no está disponible. <button type="button" onClick={() => setIntento(intento + 1)}>Volver a cargar la foto</button></p>
  return <ImagenLocal archivo={resultado.archivo} descripcion={'Foto de ' + titulo} />
}
