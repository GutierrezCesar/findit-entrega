import { useMemo, useState } from 'react'
import ReportCard from '../components/ReportCard'
import { myItems } from '../data/items'

const statuses = ['Todos', 'Publicado', 'Encontrado']

function MyPublicationsPage({ publishedReports }) {
  const [status, setStatus] = useState('Todos')
  const filteredItems = useMemo(() => {
    const allItems = [...publishedReports, ...myItems]
    return allItems.filter((item) => status === 'Todos' || item.status === status)
  }, [publishedReports, status])

  return (
    <section className="workspace-page my-publications-page">
      <header className="page-heading">
        <p className="section-eyebrow">ACTIVIDAD PERSONAL</p>
        <h1>Mis publicaciones</h1>
        <p>Solo los objetos que has publicado. Abre un aviso para ver sus coincidencias.</p>
      </header>
      <div className="status-filter" aria-label="Filtrar publicaciones por estado">
        <strong>Estado</strong>
        <div className="status-options">
          {statuses.map((option) => <button key={option} type="button" className={status === option ? 'is-selected' : ''} aria-pressed={status === option} onClick={() => setStatus(option)}>{option}</button>)}
        </div>
      </div>
      <p className="results-count">{status}</p>
      {filteredItems.length ? <div className="my-items-grid">{filteredItems.map((item) => <ReportCard item={item} variant="mine" key={item.id} />)}</div> : <div className="no-results"><h2>No hay publicaciones con este estado</h2><p>Cuando publiques un objeto, aparecerá aquí.</p><a className="button button-primary" href="#/new">Publicar un objeto</a></div>}
    </section>
  )
}

export default MyPublicationsPage
