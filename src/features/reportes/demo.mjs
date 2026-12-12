import { crearEnvio } from './formulario.mjs';
import { buscarCoincidencias } from './coincidencias.mjs';
import { catalogoFicticio } from './ejemplos.mjs';

import { estudianteDemo, leerAvisos, guardarAviso } from './almacen.mjs';
const porId = id => document.getElementById(id);
const formulario = porId('formulario');
const chat = porId('chat');
const mensajesDemo = new Map();
let avisoEnChat;

const enviar = crearEnvio(guardarAviso);

function texto(etiqueta, contenido) {
  const elemento = document.createElement(etiqueta);
  elemento.textContent = contenido;
  return elemento;
}

function tarjeta(aviso, mostrarChat) {
  const panel = document.createElement('article');
  if (aviso.foto) {
    const foto = document.createElement('div');
    foto.className = 'foto ' + aviso.foto;
    foto.setAttribute('role', 'img');
    foto.setAttribute('aria-label', aviso.titulo);
    panel.append(foto);
  }
  const tipo = aviso.tipo === 'perdido' ? 'Su dueño lo busca' : 'Alguien lo encontró';
  panel.append(texto('small', tipo), texto('h3', aviso.titulo), texto('strong', aviso.autor), texto('p', aviso.descripcion));
  if (mostrarChat) {
    const boton = texto('button', 'Abrir chat');
    boton.setAttribute('aria-label', 'Abrir chat con ' + aviso.autor + ' sobre ' + aviso.titulo);
    boton.addEventListener('click', () => {
      porId('persona').textContent = aviso.autor;
      porId('tema').textContent = aviso.titulo;
      avisoEnChat = aviso.id;
      porId('mensajes').replaceChildren(...(mensajesDemo.get(aviso.id) ?? []).map(mensaje => texto('p', mensaje)));
      porId('escribir').reset();
      chat.showModal();
    });
    panel.append(boton);
  }
  return panel;
}

function mostrarTarjetas(destino, avisos, vacio, conChat = false) {
  const elementos = avisos.map(aviso => tarjeta(aviso, conChat));
  if (!elementos.length) {
    const mensaje = texto('p', vacio);
    mensaje.className = 'vacio';
    elementos.push(mensaje);
  }
  destino.replaceChildren(...elementos);
}

function navegar() {
  const [ruta, id] = location.hash.slice(1).split('/');
  let mios;
  try {
    mios = leerAvisos();
  } catch (error) {
    for (const panel of document.querySelectorAll('main > section')) panel.hidden = panel.id !== 'publicar';
    porId('estado').textContent = error.message;
    return;
  }
  const catalogo = [...mios, ...catalogoFicticio];
  let seccion = 'publicar';
  if (ruta === 'home' || ruta === 'mis') {
    seccion = 'listado';
    porId('listado').querySelector('h1').textContent = ruta === 'mis' ? 'Mis publicaciones' : 'Home';
    mostrarTarjetas(porId('avisos'), ruta === 'mis' ? mios : catalogo, 'Tus avisos aparecerán aquí cuando publiques.');
  }
  if (ruta === 'resultado') {
    const aviso = mios.find(guardado => guardado.id === id);
    if (aviso) {
      seccion = 'resultado';
      const perdida = aviso.tipo === 'perdido';
      porId('resumen').textContent = aviso.titulo + ' · ' + (perdida ? 'Avisaste que lo perdiste' : 'Avisaste que lo encontraste');
      porId('titulo-similares').textContent = perdida ? 'Hallazgos parecidos' : 'Pérdidas parecidas';
      mostrarTarjetas(porId('similares'), buscarCoincidencias(aviso, catalogo),
        'Todavía no hay coincidencias. Tu aviso sigue publicado en Home.', true);
    }
  }
  for (const panel of document.querySelectorAll('main > section')) panel.hidden = panel.id !== seccion;
  porId(seccion).querySelector('h1').focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

formulario.addEventListener('submit', async evento => {
  evento.preventDefault();
  const boton = formulario.querySelector('button');
  if (boton.disabled) return;
  boton.disabled = true;
  porId('estado').textContent = 'Publicando…';
  try {
    const aviso = await enviar(Object.fromEntries(new FormData(formulario)), estudianteDemo);
    formulario.reset();
    porId('estado').textContent = '';
    location.hash = 'resultado/' + aviso.id;
  } catch (error) {
    porId('estado').textContent = error instanceof DOMException ? 'No se pudo guardar el aviso en esta pestaña. Intenta nuevamente.' : error.message;
  } finally {
    boton.disabled = false;
  }
});

porId('escribir').addEventListener('submit', evento => {
  evento.preventDefault();
  const campo = porId('mensaje');
  const mensaje = campo.value.trim();
  if (!mensaje) return;
  mensajesDemo.set(avisoEnChat, [...(mensajesDemo.get(avisoEnChat) ?? []), mensaje]);
  porId('mensajes').append(texto('p', mensaje));
  campo.value = '';
  campo.focus();
});

window.addEventListener('hashchange', navegar);
navegar();
