export const limitesFoto = { maxBytes: 5 * 1024 * 1024, tipos: ['image/jpeg', 'image/png'] };

export function elegirFoto(archivos, {maxBytes, tipos}) {
  if (archivos.length > 1) throw new Error('Seleccioná una sola foto.');
  const foto = archivos[0];
  if (!foto) return null;
  if (!tipos.includes(foto.type)) throw new Error('Formato de imagen no admitido.');
  if (!foto.size || foto.size > maxBytes) throw new Error('Revisá el tamaño de la foto.');
  return foto;
}

export async function adjuntarFoto(idReporte, archivos, limites, subir) {
  if (!idReporte) throw new Error('Guardá primero el reporte.');
  const foto = elegirFoto(archivos, limites);
  if (!foto) return null;
  return subir(idReporte, foto);
}
