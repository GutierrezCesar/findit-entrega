export function comoTarjeta(aviso) {
  return {
    id: aviso.id, owner: aviso.autor, title: aviso.titulo, description: aviso.descripcion,
    type: aviso.tipo === 'perdido' ? 'Perdido' : 'Encontrado', status: 'Publicado',
    date: aviso.fecha, photoUrl: aviso.photoUrl,
  };
}

export function comoAviso(item) {
  return {
    id: item.id, autor: item.owner, tipo: item.type.toLowerCase(), titulo: item.title,
    estado: (item.status ?? 'Publicado').toLowerCase(), visible: item.visible ?? true,
  };
}
