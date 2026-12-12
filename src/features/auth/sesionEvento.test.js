import test from 'node:test'
import assert from 'node:assert/strict'
import { siguienteSesion } from './sesionEvento.js'

const usuario = { id: 'u1', email: 'alumna@example.invalid' }
const cargado = { loading: false, user: usuario, accountStatus: 'ACTIVE', profileRole: 'ADMIN', error: '' }

test('TOKEN_REFRESHED del mismo usuario conserva el perfil y no vuelve a loading', () => {
  const siguiente = siguienteSesion(cargado, { user: usuario })
  assert.equal(siguiente.loading, false, 'la renovación no debe bloquear con «Comprobando sesión…»')
  assert.equal(siguiente.accountStatus, 'ACTIVE')
  assert.equal(siguiente.profileRole, 'ADMIN')
  assert.equal(siguiente.user, usuario)
})

test('un evento duplicado del mismo usuario durante la carga no reinicia el estado', () => {
  const enCarga = { loading: true, user: usuario, accountStatus: null, profileRole: null, error: '' }
  const siguiente = siguienteSesion(enCarga, { user: usuario })
  assert.equal(siguiente.loading, true)
  assert.equal(siguiente.accountStatus, null)
  assert.equal(siguiente.profileRole, null)
})

test('el cierre de sesión limpia usuario, perfil y estado', () => {
  const siguiente = siguienteSesion(cargado, null)
  assert.deepEqual(siguiente, { loading: false, user: null, accountStatus: null, profileRole: null, error: '' })
})

test('un usuario distinto reinicia la carga y descarta el perfil anterior', () => {
  const siguiente = siguienteSesion(cargado, { user: { id: 'u2' } })
  assert.equal(siguiente.loading, true)
  assert.equal(siguiente.user.id, 'u2')
  assert.equal(siguiente.accountStatus, null)
  assert.equal(siguiente.profileRole, null)
})
