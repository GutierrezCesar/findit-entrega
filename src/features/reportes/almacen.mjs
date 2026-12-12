const clave = 'findit.find27.avisos.v1';
export const estudianteDemo = 'Bruno Salazar';

function esAviso(dato) {
  return dato && ['titulo','autor','id','fecha','descripcion'].every(campo => typeof dato[campo] === 'string') &&
    ['perdido', 'encontrado'].includes(dato.tipo) && typeof dato.visible === 'boolean' && typeof dato.estado === 'string';
}

export function leerAvisos(storage) {
  try {
    const contenido = (storage ?? window.sessionStorage).getItem(clave);
    const avisos = contenido === null ? [] : JSON.parse(contenido);
    if (!Array.isArray(avisos) || !avisos.every(esAviso)) throw Error();
    return avisos;
  } catch {
    throw Error('No se pudo leer el historial de esta pestaña. Revisa el almacenamiento del navegador.');
  }
}

export function guardarAviso(reporte, storage) {
  const anteriores = leerAvisos(storage);
  const nuevo = { ...reporte, id: crypto.randomUUID(), visible: true };
  try {
    (storage ?? window.sessionStorage).setItem(clave, JSON.stringify([nuevo, ...anteriores]));
  } catch {
    throw Error('No se pudo guardar el aviso. Revisa el espacio disponible e intenta nuevamente.');
  }
  return nuevo;
}
