import { consultaCatalogo } from '../../services/catalogService.js';
import { adaptCatalogRow } from '../../data/catalogAdapter.js';
export { clienteConfigurado } from '../../lib/supabaseClient.js';
import { adjuntarFoto, elegirFoto, limitesFoto } from '../fotos/foto.mjs';
import { prepararReporte } from './formulario.mjs';

async function datosDe(operacion, mensaje) {
  const { data, error, status } = await operacion;
  if (error) {
    const fallo = new Error(mensaje, { cause: error });
    fallo.status = status ?? error.status;
    throw fallo;
  }
  return data;
}

function errorDeAutorizacion(error) {
  const status = Number(error?.status ?? error?.cause?.status);
  return status === 401 || status === 403;
}

function objetoYaExiste(error) {
  return error.error === 'Duplicate' || error.code === 'ResourceAlreadyExists' ||
    String(error.statusCode) === '409';
}

function aviso(fila, autor) {
  return {
    ...adaptCatalogRow(fila),
    foto: fila.photo_path || null,
    estado: fila.status === 'RECOVERED' ? 'recuperado' : 'publicado', autor,
  };
}

export function crearServicio(client, sesion = null) {
  function vigente() {
    if (sesion && !sesion.vigente()) throw Error('La sesión cambió. Vuelve a iniciar la operación desde tu cuenta.');
  }
  function consulta(operacion) {
    vigente();
    // Pin this request, never client-wide headers: an auth change cannot replace
    // the action's actor between validation and the deferred HTTP dispatch.
    return sesion ? operacion.setHeader('Authorization', `Bearer ${sesion.token}`) : operacion;
  }
  async function iniciarOperacion(esperado, sigueMontado = () => true) {
    const { session } = await datosDe(client.auth.getSession(), 'Inicia sesión para continuar.');
    if (!sigueMontado() || (esperado && session?.user?.id !== esperado))
      throw Error('La sesión cambió. Vuelve a iniciar la operación desde tu cuenta.');
    if (!session?.user?.id || !session.access_token) throw Error('Inicia sesión para continuar.');
    return crearServicio(client, { userId: session.user.id, token: session.access_token, vigente: sigueMontado });
  }
  async function usuario() {
    vigente();
    if (sesion) return sesion.userId;
    const { user } = await datosDe(client.auth.getUser(), 'Inicia sesión para continuar.');
    if (!user) throw Error('Inicia sesión para continuar.');
    return user.id;
  }
  return {
    iniciarOperacion,
    async cargar() {
      const userId = await usuario();
      const results = await Promise.allSettled([
        datosDe(consulta(client.from('profiles').select('full_name,access_status').eq('id', userId).single()), 'No se pudo consultar tu perfil de estudiante.'),
        datosDe(consulta(client.from('reports').select('id,user_id,report_type,title,public_description,incident_date,status,photo_path')
          .eq('user_id', userId).order('created_at', { ascending: false })), 'No se pudo cargar tu historial.'),
        datosDe(consulta(consultaCatalogo(client)), 'No se pudo cargar el catálogo.'),
      ]);
      const authorizationFailure = results.slice(0, 2)
        .find(result => result.status === 'rejected' && errorDeAutorizacion(result.reason));
      if (authorizationFailure) throw authorizationFailure.reason;
      const failure = results.find(result => result.status === 'rejected');
      if (failure) throw failure.reason;
      const [perfil, historial, publico] = results.map(result => result.value);
      vigente();
      if (perfil.access_status !== 'ACTIVE') throw Error('Tu cuenta no tiene acceso activo.');
      const idsPublicos = new Set(publico.map(item => item.id));
      const idsPropios = new Set(historial.map(item => item.id));
      return {
        userId, nombre: perfil.full_name,
        propios: historial.map(fila => ({ ...aviso(fila, perfil.full_name), visible: idsPublicos.has(fila.id), esPropio: true })),
        catalogo: publico.map(fila => ({ ...aviso(fila, fila.full_name), visible: true, esPropio: idsPropios.has(fila.id) })),
      };
    },
    async detalle(id) {
      await usuario();
      vigente();
      const fila = await datosDe(consulta(client.rpc('findit_report_detail', { p_report: id })
        .maybeSingle()), 'No se pudo cargar el detalle del reporte.');
      vigente();
      return fila ? aviso(fila, fila.full_name ?? '') : null;
    },
    async publicar(datos) {
      if (!sesion) return (await iniciarOperacion()).publicar(datos);
      const reporte = prepararReporte(datos, await usuario());
      vigente();
      return datosDe(consulta(client.rpc('findit_publish', {
        p_type: reporte.tipo === 'perdido' ? 'LOST' : 'FOUND',
        p_title: reporte.titulo, p_description: reporte.descripcion, p_date: reporte.fecha,
      })), 'No se pudo confirmar la publicación. Revisa Mis publicaciones antes de reintentar.');
    },
    async adjuntarFoto(id, archivo, progreso) {
      if (!sesion) throw Error('Inicia la operación desde tu sesión.');
      return adjuntarFoto(id, [archivo], limitesFoto, async (reporte, foto) => {
        vigente();
        if (!progreso.uploaded) {
          const { error } = await client.storage.from('report-photos').upload(reporte + '/photo', foto, {
            upsert: false, cacheControl: '0', contentType: foto.type,
            headers: { Authorization: `Bearer ${sesion.token}` },
          });
          // A previous upload can have succeeded even if its response was lost.
          if (error && !objetoYaExiste(error)) throw error;
          progreso.uploaded = true;
        }
        return datosDe(consulta(client.rpc('findit_attach_photo', { p_report: reporte })), 'No se pudo asociar la foto.');
      });
    },
    descargarFoto(ruta, signal) {
      return datosDe(client.storage.from('report-photos').download(ruta, {}, { cache: 'no-store', signal }),
        'No se pudo cargar la foto.');
    },
    async abrirChat(idAviso) {
      if (!sesion) return (await iniciarOperacion()).abrirChat(idAviso);
      vigente();
      return datosDe(consulta(client.rpc('findit_open_chat', { p_report: idAviso })), 'No se pudo abrir la conversación.');
    },
    conversaciones() {
      return datosDe(consulta(client.from('conversations').select('id,report_id,claimant_id,created_at')
        .order('created_at', { ascending: false })), 'No se pudieron cargar tus conversaciones.');
    },
    mensajes(idChat) {
      return datosDe(consulta(client.from('messages').select('id,sender_id,content,created_at').eq('conversation_id', idChat)
        .order('created_at').order('id')), 'No se pudieron cargar los mensajes.');
    },
    async consultarReporte(idChat, idMensaje) {
      if (!sesion) return (await iniciarOperacion()).consultarReporte(idChat, idMensaje);
      const filas = await datosDe(consulta(client.rpc('findit_my_message_report', {
        p_chat: idChat, p_message: idMensaje,
      })), 'No se pudo consultar el estado del reporte.');
      vigente();
      return filas[0] ?? null;
    },
    async omitirCaptura(idIncidente) {
      if (!sesion) return (await iniciarOperacion()).omitirCaptura(idIncidente);
      await datosDe(consulta(client.rpc('findit_omit_incident_evidence', {
        p_incident: idIncidente,
      })), 'No se pudo confirmar si la captura sigue pendiente.');
      vigente();
    },
    async reportarMensaje(idChat, idMensaje, motivo, captura = null) {
      if (!sesion) return (await iniciarOperacion()).reportarMensaje(idChat, idMensaje, motivo, captura);
      if (captura) elegirFoto([captura], limitesFoto);
      const descripcion = motivo.trim();
      if (!descripcion) throw Error('Describe el motivo antes de enviar el reporte.');
      vigente();
      const fallo = 'No se pudo confirmar el envío del reporte.';
      const incidente = await datosDe(consulta(client.rpc('findit_report_message', {
        p_chat: idChat, p_message: idMensaje, p_description: descripcion, ...(captura && { p_has_evidence: true }),
      })), fallo);
      if (!incidente) throw Error(fallo);
      return incidente;
    },
    async adjuntarCaptura(idIncidente, captura) {
      if (!sesion) throw Error('Inicia la operación desde tu sesión.');
      return adjuntarFoto(idIncidente, [captura], limitesFoto, async (incidente, archivo) => {
        vigente();
        const { error } = await client.storage.from('incident-evidence').upload(incidente + '/capture', archivo, {
          upsert: false, cacheControl: '0', contentType: archivo.type,
          headers: { Authorization: `Bearer ${sesion.token}` },
        });
        if (error && !objetoYaExiste(error)) throw error;
      });
    },
    async entrega(p_report, p_chat) {
      const rows = await datosDe(consulta(client.rpc('findit_delivery_status', { p_report, p_chat })),
        'No se pudo consultar la devolución.');
      if (!rows?.[0]) throw Error('Devolución no disponible.');
      return rows[0];
    },
    async confirmarEntrega(p_report, p_chat, p_type) {
      if (!sesion) return (await iniciarOperacion()).confirmarEntrega(p_report, p_chat, p_type);
      vigente();
      return datosDe(consulta(client.rpc('findit_confirm_delivery_auto', { p_report, p_chat, p_type })),
        'No se pudo confirmar la devolución.');
    },
    async enviar(idChat, contenido) {
      if (!sesion) return (await iniciarOperacion()).enviar(idChat, contenido);
      const texto = contenido.trim();
      if (!texto) throw Error('Escribe un mensaje.');
      vigente();
      return datosDe(consulta(client.rpc('findit_send_message', { p_chat: idChat, p_content: texto })), 'No se pudo confirmar el envío del mensaje.');
    },
  };
}
