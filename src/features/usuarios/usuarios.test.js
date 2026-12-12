import assert from 'node:assert/strict'
import test from 'node:test'
import { crearAdaptadorFicticio } from './adaptador-ficticio.js'
import { crearGestionUsuarios } from './usuarios.js'

const comite = { rol: 'ADMIN', estado: 'ACTIVE' }
const estudiante = { rol: 'STUDENT', estado: 'ACTIVE' }
const suspension = {
  idPerfil: 'estudiante-a',
  idIncidente: 'incidente-a',
  confirmada: true,
}

test('busca por nombre sin exponer otros datos y permite limpiar la búsqueda', async () => {
  const gestion = crearGestionUsuarios(crearAdaptadorFicticio(), comite)
  assert.deepEqual(await gestion.buscarPerfiles('  ÁLMA '), [
    { id: 'estudiante-a', nombre: 'Alma Ejemplo', estado: 'ACTIVE' },
  ])
  assert.deepEqual(await gestion.buscarPerfiles('sin coincidencias'), [])
  assert.equal((await gestion.buscarPerfiles()).length, 2)
  const vacio = crearGestionUsuarios(crearAdaptadorFicticio({ perfiles: [] }), comite)
  assert.deepEqual(await vacio.buscarPerfiles(), [])
})

test('consulta solo el incidente asociado al perfil seleccionado', async () => {
  const gestion = crearGestionUsuarios(crearAdaptadorFicticio(), comite)
  const incidente = await gestion.consultarIncidente('estudiante-a', 'incidente-a')
  assert.equal(incidente.idPerfil, 'estudiante-a')
  await assert.rejects(gestion.consultarIncidente('estudiante-b', 'incidente-a'), {
    codigo: 'INCIDENTE_NO_ENCONTRADO',
  })
  await assert.rejects(gestion.suspender({ ...suspension, idIncidente: 'ausente' }), {
    codigo: 'INCIDENTE_NO_ENCONTRADO',
  })
  assert.equal((await gestion.buscarPerfiles('Alma'))[0].estado, 'ACTIVE')
})

test('cancelar la suspensión conserva el perfil y no llama a la escritura', async () => {
  const adaptador = crearAdaptadorFicticio()
  const gestion = crearGestionUsuarios({
    ...adaptador,
    suspenderPorIncidente: () => assert.fail('No se debe guardar una suspensión cancelada'),
  }, comite)
  const anterior = await adaptador.leerPerfil('estudiante-a')
  assert.deepEqual(await gestion.suspender({ ...suspension, confirmada: false }), { cancelada: true })
  assert.deepEqual(await adaptador.leerPerfil('estudiante-a'), anterior)
})

test('la suspensión se conserva en nuevas lecturas y solicitar recuperación no la levanta', async () => {
  const adaptador = crearAdaptadorFicticio()
  const gestion = crearGestionUsuarios(adaptador, comite)
  const resultado = await gestion.suspender(suspension)
  assert.equal(resultado.cancelada, false)
  assert.equal(resultado.perfil.estado, 'SUSPENDED')

  const nuevaGestion = crearGestionUsuarios(adaptador, comite)
  assert.equal((await nuevaGestion.buscarPerfiles('Alma'))[0].estado, 'SUSPENDED')
  assert.deepEqual(await nuevaGestion.solicitarRecuperacion('estudiante-a'), { solicitada: true })
  assert.equal((await adaptador.leerPerfil('estudiante-a')).estado, 'SUSPENDED')
  assert.equal((await adaptador.leerPerfil('estudiante-b')).estado, 'SUSPENDED')
})

test('deniega operaciones al estudiante, al comité suspendido y a quien no tiene sesión', async () => {
  const adaptador = crearAdaptadorFicticio()
  for (const actor of [estudiante, { ...comite, estado: 'SUSPENDED' }, null]) {
    const gestion = crearGestionUsuarios(adaptador, actor)
    await assert.rejects(gestion.buscarPerfiles(), { codigo: 'SIN_PERMISO' })
    await assert.rejects(gestion.consultarIncidente('estudiante-a', 'incidente-a'), { codigo: 'SIN_PERMISO' })
    await assert.rejects(gestion.suspender(suspension), { codigo: 'SIN_PERMISO' })
    await assert.rejects(gestion.solicitarRecuperacion('estudiante-a'), { codigo: 'SIN_PERMISO' })
  }
  assert.equal((await adaptador.leerPerfil('estudiante-a')).estado, 'ACTIVE')
})

test('distingue fallos de lectura, recuperación y guardado, y permite reintentar', async () => {
  const adaptador = crearAdaptadorFicticio()
  const sinConexion = () => { throw new Error('Sin conexión') }
  let intentos = 0
  const gestion = crearGestionUsuarios({
    ...adaptador,
    buscarPorNombre: sinConexion,
    solicitarRecuperacion: sinConexion,
    suspenderPorIncidente(id) {
      if (++intentos === 1) sinConexion()
      return adaptador.suspenderPorIncidente(id)
    },
  }, comite)

  await assert.rejects(gestion.buscarPerfiles(), { codigo: 'ERROR_LECTURA' })
  await assert.rejects(gestion.solicitarRecuperacion('ausente'), { codigo: 'PERFIL_NO_ENCONTRADO' })
  await assert.rejects(gestion.solicitarRecuperacion('estudiante-a'), { codigo: 'ERROR_RECUPERACION' })
  await assert.rejects(gestion.suspender(suspension), { codigo: 'ERROR_GUARDADO' })
  assert.equal((await adaptador.leerPerfil('estudiante-a')).estado, 'ACTIVE')
  assert.equal((await gestion.suspender(suspension)).perfil.estado, 'SUSPENDED')
})

test('un segundo envío simultáneo no repite la suspensión', async () => {
  const adaptador = crearAdaptadorFicticio()
  let escrituras = 0
  const gestion = crearGestionUsuarios({
    ...adaptador,
    suspenderPorIncidente(id) {
      escrituras++
      return adaptador.suspenderPorIncidente(id)
    },
  }, comite)

  const primera = gestion.suspender(suspension)
  await assert.rejects(gestion.suspender(suspension), { codigo: 'EN_CURSO' })
  await primera
  await gestion.suspender(suspension)
  assert.equal(escrituras, 1)
})

test('la ficha identifica su incidente y una suspensión confirmada sobrevive a recrear el adaptador', async () => {
  const valores = new Map()
  const almacenamiento = {
    getItem: (clave) => valores.get(clave),
    setItem: (clave, valor) => valores.set(clave, valor),
  }
  const primeraSesion = crearGestionUsuarios(crearAdaptadorFicticio({ almacenamiento }), comite)
  assert.equal((await primeraSesion.consultarFicha('estudiante-a')).incidente.id, 'incidente-a')
  assert.equal((await primeraSesion.consultarFicha('estudiante-b')).incidente, null)
  await primeraSesion.suspender({ ...suspension, confirmada: false })
  assert.equal(valores.size, 0)
  await primeraSesion.suspender(suspension)

  const sesionRecargada = crearGestionUsuarios(crearAdaptadorFicticio({ almacenamiento }), comite)
  assert.equal((await sesionRecargada.consultarFicha('estudiante-a')).perfil.estado, 'SUSPENDED')
  await sesionRecargada.solicitarRecuperacion('estudiante-a')
  assert.equal((await sesionRecargada.consultarFicha('estudiante-a')).perfil.estado, 'SUSPENDED')
})
