import { useMemo, useState } from 'react'
import ReportCard from '../components/ReportCard'

function SearchPage({
  items = [],
  service,
  initialQuery = '',
  heading = 'Buscar objetos',
  description = 'Explora las publicaciones y filtra sin salir de esta vista.',
  onOpenChat,
  chatDisabled = false,
  showChat = true,
  detailFrom = '',
  emptyHeading,
  emptyDescription,
  emptyAction,
  suppressEmptyState = false,
}) {
  const [query, setQuery] = useState(initialQuery)
  const [type, setType] = useState('Todos')
  const [category, setCategory] = useState('')
  const categories = useMemo(() => [...new Set(items.map(item => item.category).filter(Boolean))], [items])
  const results = useMemo(() => items.filter(item => {
    const termsMatch = (item.title || '').toLocaleLowerCase('es-PE').includes(query.toLocaleLowerCase('es-PE'))
    return termsMatch && (type === 'Todos' || item.type === type) && (!category || item.category === category)
  }), [items, query, type, category])
  // Only suppress the "no items at all" state (for a failed history read).
  // A query with no matches over already loaded items must remain visible.
  const hideEmptyState = suppressEmptyState && items.length === 0

  return (
    <section className="workspace-page search-page">
      <header className="page-heading">
        <p className="section-eyebrow">OBJETOS DEL CAMPUS</p>
        <h1>{heading}</h1>
        <p>{description}</p>
      </header>
      <div className="search-toolbar" role="search">
        <label className="search-input-wrap"><span aria-hidden="true">⌕</span><input aria-label="Buscar por nombre del objeto" value={query} onChange={event => setQuery(event.target.value)} placeholder="Buscar por nombre" /></label>
        <label className="sr-only" htmlFor="search-type">Filtrar por tipo</label>
        <select id="search-type" value={type} onChange={event => setType(event.target.value)}>
          <option value="Todos">Todos</option><option value="Encontrado">Alguien lo encontró</option><option value="Perdido">Alguien lo perdió</option>
        </select>
        {categories.length > 0 && <label><span className="sr-only">Filtrar por categoría</span><select aria-label="Filtrar por categoría" value={category} onChange={event => setCategory(event.target.value)}>
          <option value="">Todas</option>{categories.map(option => <option key={option} value={option}>{option}</option>)}
        </select></label>}
        <button className="plain-action" type="button" onClick={() => { setQuery(''); setType('Todos'); setCategory('') }}>Limpiar filtros</button>
      </div>
      <p className="results-count">{results.length} {results.length === 1 ? 'resultado' : 'resultados'}{query && <> para «{query}»</>}</p>
      {results.length ? <div className="search-results">{results.map(item => <ReportCard
        item={item}
        service={service}
        onOpenChat={onOpenChat ? () => onOpenChat(item) : undefined}
        chatDisabled={chatDisabled}
        showChat={showChat}
        detailFrom={detailFrom}
        variant="search"
        key={item.id}
      />)}</div> : hideEmptyState ? null : <div className="no-results"><h2>{items.length ? 'No encontramos objetos' : (emptyHeading || 'Todavía no hay avisos publicados')}</h2><p>{items.length ? 'Prueba con otro nombre o limpia los filtros.' : (emptyDescription || 'Cuando haya publicaciones visibles, aparecerán aquí.')}</p>{!items.length && emptyAction && <a className="button button-primary" href={emptyAction.href}>{emptyAction.label}</a>}</div>}
    </section>
  )
}

export default SearchPage
