const reportTypes = {
  LOST: 'perdido',
  FOUND: 'encontrado',
}

const reportStatuses = {
  PUBLISHED: 'Publicado',
  RECOVERED: 'Recuperado',
}

export function formatIncidentDate(value) {
  if (!value) return ''
  const [year, month, day] = value.split('-').map(Number)
  return new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'long' })
    .format(new Date(year, month - 1, day))
}

export function adaptCatalogRow(row) {
  return {
    id: row.id,
    titulo: row.title,
    tipo: reportTypes[row.report_type] || row.report_type,
    descripcion: row.description ?? row.public_description,
    fecha: row.incident_date,
    estado: reportStatuses[row.status] || row.status,
    autor: row.full_name ?? '',
  }
}
