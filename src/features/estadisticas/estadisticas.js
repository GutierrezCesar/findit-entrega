export class ErrorEstadisticas extends Error {
  constructor(codigo, message, options) {
    super(message, options)
    this.name = 'ErrorEstadisticas'
    this.codigo = codigo
  }
}

export async function consultarEstadisticas(adaptador, actor, periodo) {
  if (actor?.rol !== 'ADMIN' || actor.estado !== 'ACTIVE') {
    throw new ErrorEstadisticas('SIN_PERMISO', 'Solo una cuenta administrativa activa puede consultar las estadísticas.')
  }

  const { mes, anio } = periodo ?? {}
  if (!Number.isInteger(mes) || mes < 1 || mes > 12
      || !Number.isInteger(anio) || anio < 1 || anio > 9999) {
    throw new ErrorEstadisticas('PERIODO_INVALIDO', 'Selecciona un mes y un año válidos.')
  }

  const actual = { mes, anio }
  const anterior = mes === 1 ? { mes: 12, anio: anio - 1 } : { mes: mes - 1, anio }

  let totales
  try {
    totales = await adaptador.consultarTotales({ actual, anterior })
  } catch (error) {
    if (error instanceof ErrorEstadisticas && error.codigo === 'SIN_PERMISO') throw error
    throw new ErrorEstadisticas('ERROR_CONSULTA', 'No se pudieron consultar las estadísticas.', { cause: error })
  }

  function resumir(periodoConsultado, totalesDelMes) {
    const { perdidos, encontrados, recuperados } = totalesDelMes
    const estado = perdidos || encontrados || recuperados ? 'con_datos' : 'sin_datos'
    return { ...periodoConsultado, estado, perdidos, encontrados, recuperados }
  }

  return {
    actual: resumir(actual, totales.actual),
    anterior: resumir(anterior, totales.anterior),
  }
}

/** Cuenta cada evento en el mes calendario de la zona indicada. */
export function calcularTotales(avisos, periodos, zonaHoraria) {
  const formato = new Intl.DateTimeFormat('en-US', {
    calendar: 'gregory',
    numberingSystem: 'latn',
    timeZone: zonaHoraria,
    year: 'numeric',
    month: 'numeric',
    era: 'short',
  })

  function clave(anio, mes) {
    return anio * 12 + mes
  }

  function mesDelEvento(fecha) {
    const partes = formato.formatToParts(new Date(fecha))
    const obtener = (tipo) => partes.find(({ type }) => type === tipo).value
    const anio = Number(obtener('year'))
    return clave(obtener('era') === 'BC' ? 1 - anio : anio, Number(obtener('month')))
  }

  const paraPeriodo = ({ anio, mes }) => [
    clave(anio, mes), { perdidos: 0, encontrados: 0, recuperados: 0 },
  ]
  const conteos = new Map([paraPeriodo(periodos.actual), paraPeriodo(periodos.anterior)])

  for (const aviso of avisos) {
    const publicacion = conteos.get(mesDelEvento(aviso.created_at))
    if (publicacion && aviso.report_type === 'LOST') publicacion.perdidos++
    if (publicacion && aviso.report_type === 'FOUND') publicacion.encontrados++

    if (aviso.recovered_at != null) {
      const recuperacion = conteos.get(mesDelEvento(aviso.recovered_at))
      if (recuperacion) recuperacion.recuperados++
    }
  }

  return {
    actual: conteos.get(clave(periodos.actual.anio, periodos.actual.mes)),
    anterior: conteos.get(clave(periodos.anterior.anio, periodos.anterior.mes)),
  }
}
