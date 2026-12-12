import { crearAdaptadorFicticio } from './adaptador-ficticio.js'
import { crearGestionIncidentes } from './incidentes.js'

const adaptador = crearAdaptadorFicticio()

export function gestionIncidentes(actor) {
  return crearGestionIncidentes(adaptador, actor)
}
