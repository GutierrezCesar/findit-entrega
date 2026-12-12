import { useState } from 'react'
import ReportCard from '../components/ReportCard'
import Icon from '../components/Icon'
import { campusItems } from '../data/items'

function HomePage({ publishedReports = [], onOpenChat }) {
  const [query, setQuery] = useState('mochila')
  const search = (event) => {
    event.preventDefault()
    window.location.hash = `#/search?q=${encodeURIComponent(query)}`
  }

  return (
    <section className="workspace-page home-page">
      <header className="page-heading">
        <h1>Home</h1>
        <p>Revisa los últimos hallazgos y pérdidas del campus.</p>
      </header>
      <form className="home-search" onSubmit={search} role="search">
        <Icon name="search" size={20} />
        <input aria-label="Buscar objetos" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar objetos del campus" />
        <button type="submit">Buscar</button>
      </form>
      <div className="home-grid">
        {[...publishedReports, ...campusItems].map((item) => <ReportCard item={item} variant="search" key={item.id} onOpenChat={onOpenChat ? () => onOpenChat(item) : undefined} />)}
      </div>
    </section>
  )
}

export default HomePage
