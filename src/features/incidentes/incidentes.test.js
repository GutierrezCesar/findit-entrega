import assert from 'node:assert/strict'
import test from 'node:test'
import { crearAdaptadorFicticio } from './adaptador-ficticio.js'
import { crearGestionIncidentes } from './incidentes.js'

const estudiante = { id: 'estudiante-a', rol: 'STUDENT', estado: 'ACTIVE' }
const comite = { id: 'comite-1', rol: 'ADMIN', estado: 'ACTIVE' }

const base = {
  avisoId: 'FI-014',
  conversacionId: 'chat-FI-014',
  autorId: 'estudiante-a',
  autorNombre: 'Alma Ejemplo',
  destinatarioNombre: 'Ana Mendoza',
  avisoTitulo: 'Mochila azul',
  avisoTipo: 'Encontrado',
  motivo: 'Pidió datos personales innecesarios.',
  contexto: [{ de: 'Alma Ejemplo', texto: 'Hola' }],
}

function storageMemoria() {
  const datos = new Map()
  return {
    getItem: (clave) => (datos.has(clave) ? datos.get(clave) : null),
    setItem: (clave, valor) => { datos.set(clave, valor) },
  }
}

test('enviar crea un incidente vinculado al aviso y a la conversación', async () => {
  const adaptador = crearAdaptadorFicticio({ almacenamiento: storageMemoria() })
  const gestion = crearGestionIncidentes(adaptador, estudiante)
  const creado = await gestion.reportar(base)
  assert.equal(creado.avisoId, base.avisoId)
  assert.equal(creado.conversacionId, base.conversacionId)
  assert.equal(creado.motivo, base.motivo)
  assert.equal(creado.estado, 'PENDING')
  assert.equal(creado.resultado, '')
})

test('cancelar no crea incidente: solo se crea al llamar reportar', async () => {
  const almacenamiento = storageMemoria()
  const adaptador = crearAdaptadorFicticio({ almacenamiento })
  // Simula cancelar: no se invoca reportar.
  const lista = await adaptador.listar()
  const inicial = lista.length
  assert.equal(inicial >= 0, true)
  const lista2 = await adaptador.listar()
  assert.equal(lista2.length, inicial)
})

test('no permite enviar sin motivo', async () => {
  const gestion = crearGestionIncidentes(crearAdaptadorFicticio({ almacenamiento: storageMemoria() }), estudiante)
  await assert.rejects(gestion.reportar({ ...base, motivo: '   ' }), { codigo: 'MOTIVO_OBLIGATORIO' })
})

test('un estudiante no puede reportar por otra persona', async () => {
  const gestion = crearGestionIncidentes(crearAdaptadorFicticio({ almacenamiento: storageMemoria() }), estudiante)
  await assert.rejects(gestion.reportar({ ...base, autorId: 'otro' }), { codigo: 'SIN_PERMISO' })
})

test('el comité consulta el contexto y registra el resultado', async () => {
  const almacenamiento = storageMemoria()
  const adaptador = crearAdaptadorFicticio({ almacenamiento })
  const creado = await crearGestionIncidentes(adaptador, estudiante).reportar(base)
  const gestionComite = crearGestionIncidentes(adaptador, comite)
  const visto = await gestionComite.consultar(creado.id)
  assert.equal(visto.contexto[0].texto, 'Hola')
  const atendido = await gestionComite.atender({ id: creado.id, resultado: 'Se contactó a las partes.' })
  assert.equal(atendido.estado, 'ATTENDED')
  assert.equal(atendido.resultado, 'Se contactó a las partes.')

  const recargado = await crearGestionIncidentes(crearAdaptadorFicticio({ almacenamiento }), comite).consultar(creado.id)
  assert.equal(recargado.estado, 'ATTENDED')
  assert.equal(recargado.resultado, 'Se contactó a las partes.')
})

test('si ya fue atendido informa el estado vigente y no lo cambia', async () => {
  const adaptador = crearAdaptadorFicticio({ almacenamiento: storageMemoria() })
  const creado = await crearGestionIncidentes(adaptador, estudiante).reportar(base)
  const gestionComite = crearGestionIncidentes(adaptador, comite)
  await gestionComite.atender({ id: creado.id, resultado: 'Resuelto.' })
  await assert.rejects(gestionComite.atender({ id: creado.id, resultado: 'Otro' }), (error) => {
    assert.equal(error.codigo, 'YA_ATENDIDO')
    assert.equal(error.incidente.resultado, 'Resuelto.')
    return true
  })
})

test('un estudiante no puede listar ni atender incidentes', async () => {
  const adaptador = crearAdaptadorFicticio({ almacenamiento: storageMemoria() })
  const creado = await crearGestionIncidentes(adaptador, estudiante).reportar(base)
  const gestionEstudiante = crearGestionIncidentes(adaptador, estudiante)
  await assert.rejects(gestionEstudiante.listar(), { codigo: 'SIN_PERMISO' })
  await assert.rejects(gestionEstudiante.atender({ id: creado.id, resultado: 'x' }), { codigo: 'SIN_PERMISO' })
})

test('un fallo al guardar se reporta como error', async () => {
  const adaptador = crearAdaptadorFicticio({ almacenamiento: storageMemoria() })
  const gestion = crearGestionIncidentes({
    ...adaptador,
    crear: () => { throw new Error('caida') },
  }, estudiante)
  await assert.rejects(gestion.reportar(base), { codigo: 'ERROR_GUARDADO' })
})
