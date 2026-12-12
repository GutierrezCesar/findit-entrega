const base = { fecha: '2026-12-05', estado: 'publicado', visible: true };

export const catalogoFicticio = [
  { ...base, id: 'hallazgo-mochila', tipo: 'encontrado', titulo: 'Mochila azul', autor: 'Ana Mendoza',
    descripcion: 'La encontré junto a las mesas de lectura de la biblioteca.', foto: 'mochila' },
  { ...base, id: 'perdida-mochila', tipo: 'perdido', titulo: 'Mochila de tela', autor: 'Luis Rojas',
    descripcion: 'La dejé en una banca del patio al salir de clase.' },
  { ...base, id: 'segunda-mochila', tipo: 'encontrado', titulo: 'Mochila gris', autor: 'Valeria Díaz',
    descripcion: 'Estaba afuera del laboratorio.' },
  { ...base, id: 'hallazgo-termo', tipo: 'encontrado', titulo: 'Termo verde', autor: 'Ana Mendoza',
    descripcion: 'Estaba debajo de una mesa del comedor.', foto: 'termo' },
];
