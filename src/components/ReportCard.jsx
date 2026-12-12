import { estudianteDemo } from '../features/reportes/almacen.mjs'
import itemPhotos from '../assets/item-photos.png'
import FotoAviso from '../features/fotos/FotoAviso'

function ReportPhoto({ item, className = '', service }) {
  if (item.photoPath && service) return <div className={`report-photo ${className}`}><FotoAviso ruta={item.photoPath} titulo={item.title} service={service} /></div>
  const cellClass = `photo-${item.photoCell}`
  return (
    <div className={`report-photo ${item.photoUrl || item.photoCell ? cellClass : 'no-photo'} ${className}`} role="img" aria-label={`Fotografía de ${item.title}`}>
      {item.photoUrl ? <img src={item.photoUrl} alt="" /> : item.photoCell ? <img src={itemPhotos} alt="" /> : <span>Sin foto adjunta</span>}
    </div>
  )
}

function ReportCard({ item, variant = 'catalog', service, onOpenChat, chatDisabled = false, showChat = true, detailFrom = '' }) {
  const isOwner = item.isOwner ?? item.owner === estudianteDemo
  const detailHash = `#/detail?id=${encodeURIComponent(item.id)}${detailFrom === 'my-publications' ? '&from=my-publications' : ''}`
  return (
    <article className={`report-card report-card-${variant}`}>
      <ReportPhoto item={item} service={service} />
      <div className="report-card-content">
        <p className="report-kicker">{item.type === 'Encontrado' ? 'ALGUIEN LO ENCONTRÓ' : 'SU DUEÑO LO BUSCA'}</p>
        <h3>{item.title}</h3>
        {item.description && <p className="report-description">{item.description}</p>}
        <p className="report-meta">{[item.location, item.date].filter(Boolean).join(' · ')}</p>
        {item.owner && <p className="report-meta">Publicado por: {item.owner}</p>}
        {item.status && <p className="report-status">Estado: {item.status}</p>}
        {(variant === 'search' || variant === 'similar') && (
          <div className="report-actions">
            <a href={detailHash}>Ver detalle</a>
            {showChat && <button type="button" data-chat-trigger={item.id} aria-label={`Abrir chat con ${item.owner || 'el autor'} sobre ${item.title}`} onClick={onOpenChat} disabled={!onOpenChat || chatDisabled || isOwner || ['Recuperado', 'recuperado'].includes(item.status)}>Abrir chat privado</button>}
          </div>
        )}
        {variant === 'mine' && <a href={detailHash}>Ver detalle</a>}
        {variant === 'detail' && showChat && <button type="button" data-chat-trigger={item.id} onClick={onOpenChat} disabled={!onOpenChat || chatDisabled || isOwner || ['Recuperado', 'recuperado'].includes(item.status)}>Abrir chat privado</button>}
      </div>
    </article>
  )
}

export default ReportCard
