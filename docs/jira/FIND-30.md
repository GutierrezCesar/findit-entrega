# FIND-30 · Subir y mostrar la foto de un reporte con permisos de Storage

- Responsable: César Gutierrez
- Reportó: César Gutierrez
- Estado: Listo
- Tipo: Task

## Descripción

Resultado. Asociar fotos al reporte correcto siguiendo los límites aprobados en FIND-12. La propuesta inicial permite una foto opcional. Coordinar el identificador del reporte con FIND-27 y la lectura pública o privada con FIND-23.

Preparar selector, vista previa y mensajes de carga, error y reintento. Validar tipo, tamaño y cantidad acordados. Configurar el bucket y las políticas para que el acceso al archivo respete la visibilidad del reporte. Definir qué ocurre si falla la subida después de guardar el reporte.

Cierre. Con el límite propuesto, probar cero, una y dos fotos, archivo inválido y fallo seguido de reintento. Si FIND-12 cambia el límite, probar el límite acordado y uno más. La foto autorizada se ve en el detalle y un segundo estudiante no accede a la de un reporte privado. Adjuntar PR y pruebas con archivos ficticios.

Para entregar el cambio, aplica FIND-19. Trabaja en tu rama, enlaza el PR y adjunta las pruebas. Tras la aprobación independiente de la última versión y la resolución de observaciones, cualquier integrante con escritura puede integrar. Quien lo haga avisa en Jira y al equipo con el PR, el commit y la parte afectada.

Aplicación al diseño acordado. Integrar la foto opcional al formulario de FIND-27 y al aviso que se muestra en Home, en su ficha y en Mis publicaciones, tanto en web como en celular. Si la foto no carga, explicar el error y permitir reintentar sobre el mismo reporte. Distinguir la foto del objeto de la captura privada de un incidente.

Prototipos de referencia: [Inicio web](https://www.figma.com/proto/Ynqxjey3uifCdsue1ow8RJ/FindIt?node-id=157-2&page-id=4%3A2&scaling=scale-down) · [Inicio móvil](https://www.figma.com/proto/Ynqxjey3uifCdsue1ow8RJ/FindIt?node-id=154-2&page-id=5%3A2&scaling=scale-down) · [Dashboard del comité](https://www.figma.com/proto/Ynqxjey3uifCdsue1ow8RJ/FindIt?node-id=29-122&page-id=4%3A2&scaling=scale-down) · [Estadísticas](https://www.figma.com/proto/Ynqxjey3uifCdsue1ow8RJ/FindIt?node-id=29-162&page-id=4%3A2&scaling=scale-down).

## Comentarios

**César Gutierrez · 07/Dec/26 9:48 AM**

Integrado en main: selector de foto y reintento de subida. PR [https://github.com/GutierrezCesar/findit/pull/5](https://github.com/GutierrezCesar/findit/pull/5) · Commit de merge fe237ef.

**César Gutierrez · 08/Dec/26 12:43 PM**

FIND-30 · Pruebas con dos estudiantes ficticios en Supabase local. Versión 43b3341.

Web y móvil emulado (390 px): se publicó un aviso con foto, se comprobó la vista previa y se abrió la foto en Home, ficha y Mis publicaciones. También se probó publicar sin foto, rechazar GIF y tamaño excesivo. Las pruebas de límites cubren cero, una y dos fotos, archivo vacío y exactamente 5 MiB.

Reintento: al fallar la subida hubo 1 aviso y 2 intentos sobre el mismo ID. Al fallar la asociación hubo 1 aviso, 1 subida y 2 intentos de asociación. También se perdió la respuesta de una subida que sí llegó al servidor: al reintentar quedó 1 aviso y 1 archivo.

Privacidad: el autor pudo abrir su foto privada desde el historial; el segundo estudiante no obtuvo la ruta ni los bytes (Storage respondió 404). La descarga anónima también recibió 404. Pasaron 26 pruebas Node, las 2 regresiones de FIND-27, ESLint y build.

PR para revisión independiente: [https://github.com/GutierrezCesar/findit/pull/20](https://github.com/GutierrezCesar/findit/pull/20)
Capturas y resultados: [https://github.com/GutierrezCesar/findit/tree/43b3341/src/features/fotos/evidencia](https://github.com/GutierrezCesar/findit/tree/43b3341/src/features/fotos/evidencia)

**César Gutierrez · 08/Dec/26 3:12 PM**

Nilda aprobó la versión 43b3341 del PR #20. La integración de las fotos en el formulario, Home, la ficha y Mis publicaciones quedó en main con el commit 54cfb8c. Las pruebas de permisos y reintentos están en el comentario anterior. Antes de desplegar el frontend, verificar en findit-dev la migración 20261208000100_find_30_own_photo_path.sql. PR: [https://github.com/GutierrezCesar/findit/pull/20](https://github.com/GutierrezCesar/findit/pull/20)


## Adjuntos

Sin adjuntos en la exportación.
