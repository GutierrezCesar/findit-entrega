import { createElement, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import AdminUsersPage from '../../src/pages/AdminUsersPage.jsx'
import '../../src/index.css'
import { crearAdaptadorFicticio } from '../../src/features/usuarios/adaptador-ficticio.js'

const contenedor = document.querySelector('#prueba')
const root = createRoot(contenedor)
const resultado = document.querySelector('#resultado')
const casos = document.querySelector('#casos')
const registro = '#/admin/usuarios'
const comiteFicticio = { rol: 'ADMIN', estado: 'ACTIVE' }
let ejecucion = 0

function ruta() {
  const parametros = new URLSearchParams(window.location.hash.split('?')[1])
  return { profileId: parametros.get('perfil'), showIncident: parametros.get('vista') === 'incidente' }
}

function VistaDePrueba({ adaptador, numero }) {
  const [vista, setVista] = useState(ruta)
  useEffect(() => {
    const navegar = () => setVista(ruta())
    window.addEventListener('hashchange', navegar)
    return () => window.removeEventListener('hashchange', navegar)
  }, [])
  return createElement('div', { 'data-ejecucion': numero },
    createElement(AdminUsersPage, { ...vista, adaptador, actor: comiteFicticio }))
}

function verificar(condicion, mensaje) {
  if (!condicion) throw new Error(mensaje)
}

async function esperar(predicado, mensaje) {
  const limite = performance.now() + 3000
  do {
    const valor = predicado()
    if (valor) return valor
    await new Promise((resolver) => setTimeout(resolver, 15))
  } while (performance.now() < limite)
  throw new Error(mensaje)
}

async function pulsar(texto, selector = 'button, a') {
  const elemento = await esperar(
    () => Array.from(contenedor.querySelectorAll(selector))
      .find((nodo) => nodo.textContent.trim() === texto || nodo.getAttribute('aria-label') === texto),
    `No se encontró «${texto}»`,
  )
  elemento.click()
}

const vista = (titulo) => esperar(
  () => contenedor.querySelector('main h1')?.textContent === titulo, `No se abrió «${titulo}»`,
)
const dialogo = () => contenedor.querySelector('dialog[open]')

async function empezar() {
  const adaptador = crearAdaptadorFicticio()
  let escritura
  history.replaceState(null, '', registro)
  root.render(createElement(VistaDePrueba, {
    key: ++ejecucion,
    numero: ejecucion,
    adaptador: {
      ...adaptador,
      suspenderPorIncidente(id) {
        return new Promise((resolver, rechazar) => {
          escritura = {
            completar: () => resolver(adaptador.suspenderPorIncidente(id)),
            fallar: () => rechazar(new Error('Fallo simulado')),
          }
        })
      },
    },
  }))
  await esperar(() => contenedor.querySelector(`[data-ejecucion="${ejecucion}"]`), 'No se montó la prueba')
  await pulsar('Ver ficha de Alma Ejemplo')
  await vista('Alma Ejemplo')
  await pulsar('Ver incidente')
  await vista('Incidente asociado')
  await pulsar('Suspender cuenta')
  await esperar(dialogo, 'No se abrió la confirmación')
  return {
    adaptador,
    iniciarEscritura: async () => {
      await pulsar('Suspender cuenta', 'dialog[open] button')
      return esperar(() => escritura, 'No se inició la escritura')
    },
  }
}

async function prueba(nombre, ejecutar) {
  const fila = document.createElement('li')
  try {
    await ejecutar()
    fila.textContent = `Pasó: ${nombre}`
  } catch (error) {
    fila.textContent = `Falló: ${nombre}. ${error.message}`
    fila.dataset.fallo = 'true'
  }
  casos.append(fila)
}

await prueba('Atrás y Adelante descartan la confirmación sin suspender la cuenta', async () => {
  const { adaptador } = await empezar()
  history.back()
  await vista('Alma Ejemplo')
  verificar(!dialogo(), 'El diálogo sigue abierto en la ficha')
  history.forward()
  await vista('Incidente asociado')
  verificar(!dialogo(), 'El historial reabrió el diálogo')
  verificar((await adaptador.leerPerfil('estudiante-a')).estado === 'ACTIVE', 'La cuenta cambió sin confirmar')
})

await prueba('Una suspensión tardía actualiza el registro sin reemplazar la vista activa', async () => {
  const { iniciarEscritura } = await empezar()
  const escritura = await iniciarEscritura()
  window.location.hash = registro
  await vista('Registro de estudiantes')
  escritura.completar()
  await esperar(() => {
    const fila = contenedor.querySelector('a[aria-label="Ver ficha de Alma Ejemplo"]')?.closest('li')
    return fila?.textContent.includes('Suspendida')
  }, 'El registro no volvió a leer el estado confirmado')
  verificar(!dialogo(), 'La respuesta abrió un diálogo en el registro')
  verificar(!contenedor.querySelector('main').textContent.includes('Cargando estudiantes'), 'La vista quedó cargando')
})

await prueba('Un error tardío se descarta aunque se vuelva al mismo incidente', async () => {
  const { iniciarEscritura, adaptador } = await empezar()
  const escritura = await iniciarEscritura()
  history.back()
  await vista('Alma Ejemplo')
  history.forward()
  await vista('Incidente asociado')
  escritura.fallar()
  // Esperar un turno de render para observar el resultado del rechazo asíncrono.
  await new Promise((resolver) => requestAnimationFrame(() => requestAnimationFrame(resolver)))
  verificar(!dialogo(), 'La operación anterior reabrió el diálogo')
  verificar(!contenedor.querySelector('[role="alert"]'), 'El error se mostró en la nueva visita')
  verificar((await adaptador.leerPerfil('estudiante-a')).estado === 'ACTIVE', 'El fallo cambió el perfil')
})

const fallos = casos.querySelectorAll('[data-fallo]').length
resultado.textContent = fallos ? `${fallos} pruebas fallidas` : '3 pruebas de navegador superadas'
root.unmount()
