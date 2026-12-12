import ReportCard from '../components/ReportCard'
import { campusItems } from '../data/items'

import { buscarCoincidencias } from '../features/reportes/coincidencias.mjs'
import { comoAviso } from '../features/reportes/presentacion.mjs'

function PublishedPage({ report, onOpenChat }) {
  if (!report) return <section className="workspace-page"><h1>No hay un aviso para mostrar</h1><a href="#/new">Publicar un objeto</a></section>
  const ids = new Set(buscarCoincidencias(report, campusItems.map(comoAviso)).map(item => item.id))
  const matches = campusItems.filter(item => ids.has(item.id))
  const lost = report.tipo === 'perdido'
  return (
    <section className="workspace-page published-page">
      <p className="section-eyebrow">AVISO CREADO EN ESTA DEMOSTRACIÓN</p>
      <h1>Tu aviso ya está en Home</h1>
      <p className="published-subtitle">{report.titulo} · {lost ? 'Avisaste que lo perdiste' : 'Avisaste que lo encontraste'}</p>
      <h2>{lost ? 'Hallazgos parecidos' : 'Pérdidas parecidas'}</h2>
      {matches.length ? <div className="similar-items">
        {matches.map((item) => <ReportCard item={item} variant="similar" key={item.id} onOpenChat={onOpenChat ? () => onOpenChat(item) : undefined} />)}
      </div> : <p className="no-results">Todavía no hay coincidencias. Tu aviso sigue publicado en Home.</p>}
      <div className="published-actions"><a className="button button-outline" href="#/home">Ir a Home</a><a className="button button-primary" href="#/my-publications">Mis publicaciones</a></div>
      <p className="prototype-note">Demo con datos ficticios. El aviso se conserva en esta pestaña.</p>
    </section>
  )
}

export default PublishedPage
