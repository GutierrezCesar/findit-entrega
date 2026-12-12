import test from 'node:test'
import assert from 'node:assert/strict'
import { adaptCatalogRow, formatIncidentDate } from './catalogAdapter.js'

test('maps only the public catalog fields returned by findit_catalog', () => {
  const result = adaptCatalogRow({
    id: '11111111-1111-4111-8111-111111111111',
    report_type: 'FOUND',
    title: 'Mochila azul',
    description: 'Junto a la biblioteca',
    incident_date: '2026-12-08',
    status: 'PUBLISHED',
    full_name: 'Ana Mendoza',
    photo_path: 'reports/111/photo.jpg',
    email: 'private@example.test',
    student_code: '123456789',
    verification_detail: 'Detalle privado',
  })

  assert.deepEqual(result, {
    id: '11111111-1111-4111-8111-111111111111',
    titulo: 'Mochila azul',
    tipo: 'encontrado',
    descripcion: 'Junto a la biblioteca',
    fecha: '2026-12-08',
    estado: 'Publicado',
    autor: 'Ana Mendoza',
  })
  assert.equal('location' in result, false)
  assert.equal('category' in result, false)
  assert.equal('owner' in result, false)
  assert.equal('photo_path' in result, false)
  assert.equal('email' in result, false)
  assert.equal('student_code' in result, false)
  assert.equal('verification_detail' in result, false)
  assert.equal(formatIncidentDate(result.fecha), '8 de diciembre')
})

test('maps LOST reports and leaves an absent private photo path empty', () => {
  const result = adaptCatalogRow({
    id: '22222222-2222-4222-8222-222222222222',
    report_type: 'LOST',
    title: 'Termo verde',
    description: 'Cerca del patio',
    incident_date: '2026-12-07',
    status: 'PUBLISHED',
    full_name: 'Luis Rojas',
    photo_path: null,
  })

  assert.equal(result.tipo, 'perdido')
  assert.equal('photoPath' in result, false)
  assert.equal(result.estado, 'Publicado')
  assert.equal(result.autor, 'Luis Rojas')
})
