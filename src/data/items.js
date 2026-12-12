export const campusItems = [
  { id: 'FI-014', title: 'Mochila azul', type: 'Encontrado', category: 'Estudio', description: 'Mochila azul encontrada junto a las mesas de lectura.', location: 'Biblioteca central', date: '8 de diciembre', photoCell: 'backpack', owner: 'Ana Mendoza' },
  { id: 'FI-015', title: 'Termo verde', type: 'Perdido', category: 'Accesorios', description: 'Termo verde con tapa gris, encontrado junto a las bancas.', location: 'Patio central', date: '7 de diciembre', photoCell: 'thermos', owner: 'Ana Mendoza' },
  { id: 'FI-016', title: 'Juego de llaves', type: 'Encontrado', category: 'Accesorios', description: 'Juego de llaves con aro metálico.', location: 'Patio principal', date: '6 de diciembre', photoCell: 'keys', owner: 'Luis Rojas' },
  { id: 'FI-017', title: 'Estuche azul', type: 'Encontrado', category: 'Estudio', description: 'Estuche azul de tela sobre una mesa del aula.', location: 'Aulas generales', date: '8 de diciembre', photoCell: 'case', owner: 'Bruno Salazar' },
  { id: 'FI-019', title: 'Mochila de tela', type: 'Encontrado', description: 'La encontré en la cafetería.', location: 'Cafetería', date: '7 de diciembre', owner: 'Luis Rojas' },
  { id: 'FI-020', title: 'Mochila gris', type: 'Perdido', description: 'La dejé junto al laboratorio.', location: 'Laboratorio', date: '7 de diciembre', owner: 'Valeria Díaz' },
]

export const myItems = [
  { ...campusItems[1], type: 'Perdido', status: 'Publicado' },
  { ...campusItems[3], type: 'Encontrado', status: 'Encontrado' },
]

export const categories = ['Accesorios', 'Estudio', 'Tecnología', 'Otros']
