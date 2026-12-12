import { expect, test } from '@playwright/test'

test('el estudiante cancela o confirma un mensaje ajeno y conserva su borrador de chat', async ({ page }) => {
  await page.route('**/src/features/reportes/servidor.mjs*', ruta => ruta.fulfill({
    contentType: 'text/javascript',
    body: `
      const session = { user: { id: 'alma' } }
      export const clienteConfigurado = () => ({
        auth: {
          getSession: async () => ({ data: { session } }),
          onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
        },
        rpc: async () => ({ data: { role: 'STUDENT', access_status: 'ACTIVE' } }),
      })
      window.reportesEnviados = []
      const casos = JSON.parse(sessionStorage.getItem('casos') || '{}')
      const persistir = () => sessionStorage.setItem('casos', JSON.stringify(casos))
      const servicio = {
        cargar: async () => ({ userId: 'alma', nombre: 'Alma', propios: [], catalogo: [] }),
        conversaciones: async () => [{ id: 'chat-1', report_id: 'aviso-1' }],
        mensajes: async () => [
          { id: 'omitir', sender_id: 'leo', content: 'Mensaje con captura pendiente' },
          { id: 'con-captura', sender_id: 'leo', content: 'Otro mensaje con captura' },
          { id: 'propio', sender_id: 'alma', content: 'Mi mensaje' },
          { id: 'otro', sender_id: 'leo', content: 'Mensaje elegido' },
          { id: 'privado', sender_id: 'leo', content: 'Mensaje privado sin reportar' },
        ],
        iniciarOperacion: async () => servicio,
        consultarReporte: async (_chat, mensaje) => casos[mensaje] || null,
        omitirCaptura: async id => {
          Object.values(casos).find(caso => caso.id === id).evidence_pending = false
          persistir()
        },
        adjuntarCaptura: async (id, archivo) => {
          window.subidas = [...(window.subidas || []), [id, archivo.name]]
          if (window.subidas.length === 1) throw Error('Respuesta perdida')
          Object.values(casos).find(caso => caso.id === id).evidence_pending = false
          persistir()
        },
        reportarMensaje: (...args) => {
          window.reportesEnviados.push([args[0], args[1], args[2], args[3]?.name || null])
          return new Promise((resolve, reject) => {
            const guardar = () => {
              casos[args[1]] ??= { id: 'caso-' + args[1], description: args[2], evidence_pending: Boolean(args[3]) }
              persistir()
            }
            window.aceptarReporte = () => { guardar(); resolve(casos[args[1]].id) }
            window.perderConfirmacion = () => { guardar(); reject(Error('Respuesta perdida')) }
            window.rechazarReporte = () => reject(Error('Permiso denegado.', { cause: { code: '42501' } }))
            window.perderRespuesta = () => reject(Error('Conexión interrumpida.'))
          })
        },
      }
      export const crearServicio = () => servicio
    `,
  }))
  await page.goto('/#/chat?id=chat-1')
  const propio = page.getByRole('listitem').filter({ hasText: 'Mi mensaje' })
  await expect(propio.getByRole('button')).toHaveCount(0)
  const elegir = page.getByRole('listitem').filter({ hasText: 'Mensaje elegido' }).getByRole('button')
  const borrador = page.getByRole('textbox', { name: 'Mensaje', exact: true })
  await borrador.fill('Mi borrador')
  await elegir.click()
  const form = page.getByRole('form', { name: 'Reportar mensaje' })
  const motivo = form.getByLabel('Motivo del reporte')
  const confirmar = form.getByRole('button', { name: 'Enviar reporte' })
  await expect(motivo).toBeFocused()
  await expect(form).toContainText('Mensaje elegido')
  await expect(form).not.toContainText('Mensaje privado sin reportar')
  await expect(confirmar).toBeDisabled()
  await motivo.fill('No enviar')
  await form.getByRole('button', { name: 'Cancelar' }).click()
  await expect(elegir).toBeFocused()
  expect(await page.evaluate(() => window.reportesEnviados)).toEqual([])
  await elegir.click()
  await motivo.fill(' Motivo de prueba ')
  await confirmar.click()
  await expect(form.getByRole('button', { name: 'Enviando…' })).toBeDisabled()
  await expect(page.getByText('Reporte enviado al comité.')).toHaveCount(0)
  await page.evaluate(() => window.rechazarReporte())
  await expect(form.getByRole('alert')).toBeVisible()
  await expect(motivo).toHaveValue(' Motivo de prueba ')
  await confirmar.click()
  await page.evaluate(() => window.aceptarReporte())
  await expect(page.getByText('Reporte enviado al comité.')).toBeVisible()
  await expect(borrador).toHaveValue('Mi borrador')
  expect(await page.evaluate(() => window.reportesEnviados)).toEqual([
    ['chat-1', 'otro', 'Motivo de prueba', null], ['chat-1', 'otro', 'Motivo de prueba', null],
  ])

  const otroMensaje = page.getByRole('listitem').filter({ hasText: 'Mensaje privado sin reportar' })
  await otroMensaje.getByRole('button').click()
  await motivo.fill('Segundo motivo')
  await confirmar.click()
  await page.evaluate(() => window.perderRespuesta())
  await expect(page.getByText(/si el comité recibió el reporte/)).toBeVisible()
  await expect(page.getByText('Reporte enviado al comité.')).toHaveCount(0)
  await form.getByRole('button', { name: 'Comprobar reporte' }).click()
  await expect(motivo).toHaveValue('Segundo motivo')
  await confirmar.click()
  await page.evaluate(() => window.perderConfirmacion())
  await expect(form.getByRole('alert')).toBeVisible()
  await form.getByRole('button', { name: 'Cerrar' }).click()
  await otroMensaje.getByRole('button').click()
  await expect(form.getByText('El comité ya recibió este reporte.')).toBeVisible()
  await expect(motivo).toHaveValue('Segundo motivo')
  await expect(confirmar).toHaveCount(0)
  await form.getByRole('button', { name: 'Cerrar' }).click()

  const conCaptura = page.getByRole('listitem').filter({ hasText: 'Otro mensaje con captura' })
  await conCaptura.getByRole('button').click()
  await motivo.fill('Ver captura')
  await form.getByLabel('Captura opcional').setInputFiles({
    name: 'captura.png', mimeType: 'image/png', buffer: Buffer.from('prueba'),
  })
  await confirmar.click()
  await page.evaluate(() => window.aceptarReporte())
  await expect(form.getByRole('alert')).toContainText('El comité recibió el reporte')
  await form.getByRole('button', { name: 'Reintentar captura' }).click()
  await expect(page.getByText('Reporte enviado al comité con la captura.')).toBeVisible()
  expect(await page.evaluate(() => window.subidas)).toEqual([
    ['caso-con-captura', 'captura.png'], ['caso-con-captura', 'captura.png'],
  ])
  expect(await page.evaluate(() => window.reportesEnviados.filter(args => args[1] === 'con-captura'))).toEqual([
    ['chat-1', 'con-captura', 'Ver captura', 'captura.png'],
  ])

  const pendiente = page.getByRole('listitem').filter({ hasText: 'Mensaje con captura pendiente' })
  await pendiente.getByRole('button').click()
  await motivo.fill('Motivo original')
  await form.getByLabel('Captura opcional').setInputFiles({
    name: 'original.png', mimeType: 'image/png', buffer: Buffer.from('original'),
  })
  await confirmar.click()
  await page.evaluate(() => window.perderConfirmacion())
  await expect(form.getByRole('alert')).toBeVisible()
  await page.reload()
  await pendiente.getByRole('button').click()
  await expect(motivo).toHaveValue('Motivo original')
  await expect(motivo).not.toBeEditable()
  await expect(form.getByRole('button', { name: 'Reintentar captura' })).toBeDisabled()
  await form.getByLabel('Captura opcional').setInputFiles({
    name: 'otra.png', mimeType: 'image/png', buffer: Buffer.from('otra'),
  })
  await form.getByRole('button', { name: 'Reintentar captura' }).click()
  await expect(form.getByRole('alert')).toContainText('El comité recibió el reporte')
  expect(await page.evaluate(() => window.subidas)).toEqual([['caso-omitir', 'otra.png']])
  await form.getByRole('button', { name: 'Continuar sin captura' }).click()
  await expect(page.getByText('El comité recibió el reporte. No hay una captura pendiente.')).toBeVisible()
  await page.reload()
  await pendiente.getByRole('button').click()
  await expect(form.getByText('El comité ya recibió este reporte.')).toBeVisible()
  await expect(form.getByRole('button', { name: 'Continuar sin captura' })).toHaveCount(0)
  expect(await page.evaluate(() => window.reportesEnviados)).toEqual([])
})
