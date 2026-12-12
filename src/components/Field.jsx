function Field({ label, id, hint, as = 'input', children, ...props }) {
  const control = as === 'textarea'
    ? <textarea className="form-control" id={id} {...props} />
    : as === 'input'
      ? <input className="form-control" id={id} {...props} />
      : <select className="form-control" id={id} {...props}>{children}</select>
  return (
    <label className="form-field" htmlFor={id}>
      <span className="field-label">{label}</span>
      {control}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  )
}

export default Field
