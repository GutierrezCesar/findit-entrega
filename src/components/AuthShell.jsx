import Brand from './Brand'
import campusPhoto from '../assets/campus-return.png'

function AuthShell({ children, className = '' }) {
  return (
    <main className={`auth-shell ${className}`}>
      <section className="auth-story" style={{ backgroundImage: `linear-gradient(180deg, rgba(13, 27, 50, .1) 23%, rgba(13, 27, 50, .94) 100%), url(${campusPhoto})` }}>
        <Brand className="auth-brand" />
        <div className="story-copy">
          <span className="story-accent" />
          <h1>De vuelta<br />a tus manos.</h1>
          <p>Encuentra lo que perdiste o ayuda a devolver un objeto en tu campus.</p>
        </div>
      </section>
      <section className="auth-content">{children}</section>
    </main>
  )
}

export default AuthShell
