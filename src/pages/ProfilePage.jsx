import ReportCard from '../components/ReportCard'
import { myItems } from '../data/items'

function ProfilePage() {
  return (
    <section className="workspace-page profile-page">
      <a className="back-link" href="#/home">‹ &nbsp; Volver</a>
      <p className="section-eyebrow">COMUNIDAD UNIVERSITARIA</p>
      <h1>Mi perfil</h1>
      <div className="profile-summary">
        <span className="profile-avatar">BS</span>
        <div><h2>Bruno Salazar</h2><p>Estudiante · bruno@campus.edu.pe</p></div>
        <a className="button button-outline" href="#/role">Cerrar sesión</a>
      </div>
      <section className="profile-posts">
        <h2>Mis publicaciones</h2>
        <div className="profile-post-grid">{myItems.map((item) => <ReportCard item={item} variant="mine" key={item.id} />)}</div>
      </section>
    </section>
  )
}

export default ProfilePage
