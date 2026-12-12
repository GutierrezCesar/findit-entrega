import { useRef, useState } from 'react'
import Field from '../components/Field'
import Icon from '../components/Icon'

const initialReport = {
  type: 'Perdí un objeto',
  title: '',
  date: '',
  description: '',
}

function NewReportPage({ onPublish }) {
  const [report, setReport] = useState(initialReport)
  const [photoUrl, setPhotoUrl] = useState('')
  const [notice, setNotice] = useState('')

  const inFlight = useRef(false)
  const [saving, setSaving] = useState(false)

  const updateReport = (event) => {
    setReport((current) => ({ ...current, [event.target.name]: event.target.value }))
    setNotice('')
  }

  const updatePhoto = (event) => {
    const photo = event.target.files[0]
    if (!photo) return
    if (!photo.type.startsWith('image/')) {
      setNotice('El archivo debe ser una imagen.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => { setPhotoUrl(reader.result); setNotice('') }
    reader.readAsDataURL(photo)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (inFlight.current) return
    inFlight.current = true
    setSaving(true)
    try {
      await onPublish({ tipo: report.type.startsWith('Encontré') ? 'encontrado' : 'perdido',
        titulo: report.title, descripcion: report.description, fecha: report.date }, photoUrl)
    } catch (error) {
      setNotice(error.message)
    } finally {
      inFlight.current = false
      setSaving(false)
    }
  }

  return (
    <section className="workspace-page publish-page">
      <header className="page-heading">
        <p className="section-eyebrow">NUEVA PUBLICACIÓN</p>
        <h1>Publicar un objeto</h1>
        <p>Comparte lo que perdiste o encontraste. El aviso se publica de inmediato.</p>
      </header>
      <form className="publish-layout" onSubmit={handleSubmit}>
        <div className="publish-form-card">
          <div className="form-grid">
            <Field as="select" id="type" name="type" label="Tipo de publicación" value={report.type} onChange={updateReport} required>
              <option>Perdí un objeto</option><option>Encontré un objeto</option>
            </Field>
            <Field id="title" name="title" label="Nombre del objeto" value={report.title} onChange={updateReport} required maxLength={80} />
            <Field id="date" name="date" label="Fecha" type="date" value={report.date} onChange={updateReport} required />
            <Field as="textarea" id="description" name="description" label="Descripción del objeto y del lugar" value={report.description} onChange={updateReport} rows={3} required maxLength={500} />
            <label className="photo-upload" htmlFor="report-photo">
              <Icon name="camera" size={17} /><span>{photoUrl ? 'Cambiar fotografía' : 'Adjuntar foto de muestra'}</span>
              <input id="report-photo" type="file" accept="image/*" onChange={updatePhoto} />
            </label>
          </div>
          {notice && <p className="form-notice" role="alert">{notice}</p>}
        </div>
        <aside className="live-preview" aria-label="Vista previa de la publicación">
          <h2>VISTA PREVIA</h2>
          {photoUrl ? <img className="preview-photo" src={photoUrl} alt="Vista previa del objeto" /> : <p className="preview-empty">Aún no hay una foto adjunta.</p>}
          <h3>{report.title || 'Nombre del objeto'}</h3>
          <p>{report.type.startsWith('Encontré') ? 'Objeto encontrado' : 'Objeto perdido'}</p>
          <button className="preview-publish" type="submit" disabled={saving}>{saving ? 'Publicando…' : 'Publicar ahora'}</button>
          <a className="preview-cancel" href="#/home">Cancelar</a>
          <p className="prototype-note">Demo con datos ficticios. Tus publicaciones se guardan en esta pestaña.</p>
        </aside>
      </form>
    </section>
  )
}

export default NewReportPage
