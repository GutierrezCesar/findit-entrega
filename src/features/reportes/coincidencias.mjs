// Para la demo, el nombre del objeto pesa más que su color o el lugar.
function pluralDe(palabra) {
  if (palabra.endsWith('z')) return palabra.slice(0, -1) + 'ces';
  return palabra + (/[aeiou]$/.test(palabra) ? 's' : 'es');
}

const descriptores = new Set(
  'de del con sin para mi un una el la los las y en azul verde gris rojo roja negro negra blanco blanca grande pequeno pequena oscuro oscura amarillo amarilla morado morada marron naranja rosa'.split(' ')
    .flatMap(palabra => [palabra, pluralDe(palabra)]),
);

function mismoObjeto(primero, segundo) {
  return primero === segundo || pluralDe(primero) === segundo || primero === pluralDe(segundo);
}

function palabrasDelObjeto(titulo) {
  const palabras = titulo.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').match(/[a-z0-9]+/g) ?? [];
  // «de tela» y «con cierre» describen el objeto, no lo identifican.
  const principales = palabras.filter(palabra => !descriptores.has(palabra));
  if (mismoObjeto(principales[0] ?? '', 'juego') && palabras[palabras.indexOf(principales[0]) + 1] === 'de') principales.shift();
  return principales.slice(0, 1);
}

export function buscarCoincidencias(aviso, catalogo) {
  const palabras = palabrasDelObjeto(aviso.titulo);
  const opuesto = aviso.tipo === 'perdido' ? 'encontrado' : 'perdido';
  return catalogo.filter(otro =>
    otro.tipo === opuesto && otro.autor !== aviso.autor &&
    otro.visible === true && otro.estado === 'publicado' &&
    palabrasDelObjeto(otro.titulo).some(palabra => palabras.some(principal => mismoObjeto(principal, palabra)))
  );
}
