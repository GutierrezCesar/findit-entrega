export function prepararReporte(datos, autor) {
  if (!autor) throw new Error('Ingresa con una cuenta de estudiante.');
  const reporte = {};
  for (const campo of ['tipo', 'titulo', 'descripcion', 'fecha']) {
    reporte[campo] = String(datos[campo] ?? '').trim();
    if (!reporte[campo]) throw new Error('Completa el campo ' + campo + '.');
  }
  if (!['perdido', 'encontrado'].includes(reporte.tipo)) throw new Error('Selecciona un tipo válido.');
  const fecha = new Date(reporte.fecha + 'T00:00:00Z');
  if (Number.isNaN(fecha.getTime()) || fecha.toISOString().slice(0, 10) !== reporte.fecha)
    throw new Error('Revisa la fecha del incidente.');
  return { ...reporte, autor, estado: 'publicado' };
}

export function crearEnvio(guardar) {
  let ocupado = false;
  return async (datos, autor) => {
    if (ocupado) return;
    const reporte = prepararReporte(datos, autor);
    ocupado = true;
    try { return await guardar(reporte); }
    finally { ocupado = false; }
  };
}
