# FIND-31 · Atender en el comité los problemas reportados por estudiantes

- Responsable: César Gutierrez
- Reportó: César Gutierrez
- Estado: Listo
- Tipo: Task

## Descripción

Entregable. Implementar el botón Reportar un problema en el chat y la bandeja de incidentes del comité. El estudiante revisa el motivo antes de enviar o cancelar. Al enviar, guardar el incidente vinculado al aviso y a la conversación. El comité consulta el contexto reportado, revisa el caso y registra el resultado. Probar con datos ficticios mientras se completan las políticas de FIND-23. Si falla una operación o el caso ya fue atendido, mostrar su estado vigente.

Cierre. Publicar un aviso y verificar que aparece de inmediato y que la bandeja no recibe un caso. Cancelar un reporte y comprobar el mismo resultado. Enviarlo, verificar que el comité puede atenderlo y que un estudiante no puede resolverlo. Recargar y comprobar que persiste el resultado. Adjuntar PR y pruebas de permisos con ambos roles.

Para entregar el cambio, aplica FIND-19. Trabaja en tu rama, enlaza el PR y adjunta las pruebas. Tras la aprobación independiente de la última versión y la resolución de observaciones, cualquier integrante con escritura puede integrar. Quien lo haga avisa en Jira y al equipo con el PR, el commit y la parte afectada.

## Comentarios

**César Gutierrez · 04/Dec/26 10:12 AM**

Cobertura de administración. Incluir una vista de todas las publicaciones por estado, además de la cola de pendientes. Verificar aprobar, rechazar y la edición o retirada que permita FIND-12; registrar el resultado visible al autor y en el catálogo.

**César Gutierrez · 06/Dec/26 6:27 PM**

Criterio vigente para desarrollo y pruebas: la cola del comité contiene incidentes enviados por estudiantes. Publicar un aviso o abrir un chat no crea un incidente. Para probar esta actividad, cancelar primero un reporte, enviarlo después y atenderlo desde el panel. La cola de aprobación de publicaciones mencionada en el comentario anterior corresponde al diseño previo.

**César Gutierrez · 10/Dec/26 5:30 PM**

FIND-31 listo para revisión en el PR #23, commit f22e18a. Prueba con dos estudiantes y un administrador en Supabase local: publicar y cancelar dejaron la bandeja intacta. Enviar creó un caso con el mensaje seleccionado y la captura privada. El comité registró el resultado, lo volvió a ver tras recargar y pudo abrir la ficha del remitente para FIND-37. Se verificaron las denegaciones de permisos. Pasaron 88 pruebas Node, las dos pruebas de navegador (escritorio y móvil), lint y build. Evidencia y pasos de despliegue: [https://github.com/GutierrezCesar/findit/pull/23#issuecomment-7602620142](https://github.com/GutierrezCesar/findit/pull/23#issuecomment-7602620142)

**César Gutierrez · 10/Dec/26 6:31 PM**

FIND-31 quedó integrado en main. El estudiante puede reportar un mensaje del chat y el comité puede atender el incidente. Las pruebas con ambos roles en Supabase local quedaron documentadas en el PR.
PR #23: [https://github.com/GutierrezCesar/findit/pull/23](https://github.com/GutierrezCesar/findit/pull/23)
Commit del merge: 83d5d32c65f52729f76034d7ca3da21299bcb088


## Adjuntos

Sin adjuntos en la exportación.
