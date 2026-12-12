function Brand({ className = '', href = '#/role' }) {
  return (
    <a className={`findit-brand ${className}`} href={href} aria-label="FindIt, ir al inicio">
      <span className="findit-mark" aria-hidden="true"><span /><i /></span>
      <span className="findit-word">Find<span>It</span></span>
    </a>
  )
}

export default Brand
