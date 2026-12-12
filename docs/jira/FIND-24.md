# FIND-24 · Prototipar en Figma las pantallas del estudiante y del administrador

- Responsable: César Gutierrez
- Reportó: Nilda
- Estado: Listo
- Tipo: Subtask
- Tarea principal: FIND-10

## Descripción

Entregable. Prototipo web y móvil con el logo FindIt y la paleta turquesa y púrpura. Seguir FIND-12, respetar los campos privados de FIND-14 y alinear los campos del formulario con FIND-15. Usar componentes reutilizables y distinguir permisos por rol.

Estudiante. Registrar cuenta, iniciar sesión y recuperar acceso. En Home aparecen todos los avisos. Buscar por nombre y tipo, abrir un resultado y regresar al origen. Cada publicación permite ver el perfil, chatear y comentar dentro de la ficha con menciones. El perfil separa los datos del estudiante de sus publicaciones.

Publicación y entrega. Elegir «Perdí un objeto» o «Encontré un objeto», indicar nombre, fecha y descripción con el lugar, y foto opcional. Publicar de inmediato y mostrar coincidencias del tipo opuesto. En web el chat permite seguir navegando, en celular se entra por la lista de conversaciones. Coordinar dentro del chat y registrar Entregado y Recibido.

Administración. Revisar un reporte de conversación con descripción y captura; distinguirlo de un fallo técnico. Abrir la ficha del estudiante reportado, suspender o reactivar su cuenta y reflejar el estado en el registro. Incluir Dashboard, acceso a recuperación de cuenta y estadísticas por mes/año, comparación con el mes anterior y distribución por tipo.

Cierre. César confirma la revisión con Nilda; se conserva el acuerdo de aceptación por el responsable registrado en los comentarios. Comprobar publicación, búsqueda, coincidencias, chat, entrega y atención de incidentes con datos ficticios. Documentar estados de carga, vacío, error y éxito. Las referencias sirven a FIND-27, FIND-28 y FIND-31.

Prototipos de referencia: [Inicio web](https://www.figma.com/proto/Ynqxjey3uifCdsue1ow8RJ/FindIt?node-id=157-2&page-id=4%3A2&scaling=scale-down) · [Inicio móvil](https://www.figma.com/proto/Ynqxjey3uifCdsue1ow8RJ/FindIt?node-id=154-2&page-id=5%3A2&scaling=scale-down) · [Dashboard del comité](https://www.figma.com/proto/Ynqxjey3uifCdsue1ow8RJ/FindIt?node-id=29-122&page-id=4%3A2&scaling=scale-down) · [Estadísticas](https://www.figma.com/proto/Ynqxjey3uifCdsue1ow8RJ/FindIt?node-id=29-162&page-id=4%3A2&scaling=scale-down).

## Comentarios

**César Gutierrez · 04/Dec/26 10:12 AM**

Diseñar el recorrido del estudiante en móvil y escritorio y la vista administrativa. Incluir mis reportes, usuarios y estadísticas, además de carga, catálogo vacío y error. Cierre con enlace de Figma, revisión del equipo y una navegación de ejemplo que FIND-27 pueda reproducir.

**César Gutierrez · 05/Dec/26 9:19 PM**

Diseño para revisión entre dos personas. Figma: [https://www.figma.com/design/Ynqxjey3uifCdsue1ow8RJ/Untitled?node-id=4-3](https://www.figma.com/design/Ynqxjey3uifCdsue1ow8RJ/Untitled?node-id=4-3)
Prototipo navegable: [https://github.com/GutierrezCesar/findit/pull/6](https://github.com/GutierrezCesar/findit/pull/6)  — abrir docs/prototipo/index.html en el navegador. Usa datos ficticios.
Validación 1 (estudiante): publicar un objeto, buscarlo cuando esté aprobado y consultar su estado en Mis reportes. Validación 2 (administración): aprobar el reporte, revisar una solicitud de recuperación y confirmar la devolución. Anotar en este ticket el recorrido, el resultado y cualquier ajuste.
Referencias para FIND-27, FIND-28 y FIND-31: en Figma están el formulario, el catálogo con filtros, el detalle, el reclamo privado y la gestión administrativa. Se reutilizan cabecera, campos con etiqueta, botones de acción e indicadores de estado. Pendientes la validación de dos personas y la confirmación de acceso al archivo por los cuatro integrantes.

**César Gutierrez · 05/Dec/26 9:26 PM**

Revisión del aplicativo móvil: [https://www.figma.com/design/Ynqxjey3uifCdsue1ow8RJ/Untitled?node-id=5-3](https://www.figma.com/design/Ynqxjey3uifCdsue1ow8RJ/Untitled?node-id=5-3)
La página «FIND-24 · Aplicativo móvil» reúne diez vistas del estudiante y administración. Para la exposición, abrir docs/prototipo/movil.html desde la rama del PR #6. La demostración admite búsqueda, reclamo privado, revisión y devolución con datos ficticios. Se probaron ambos perfiles, el ancho de 375 px y la preferencia de movimiento reducido. Pendiente la validación por dos integrantes.

**César Gutierrez · 05/Dec/26 9:33 PM**

Revisión de alcance y diseño. 16 pantallas web y 17 móviles: acceso, registro y salida; publicación con foto opcional; catálogo y filtros; seguimiento; moderación, correcciones, verificación, devolución, perfiles e indicadores. Web estudiante: [https://www.figma.com/design/Ynqxjey3uifCdsue1ow8RJ/Untitled?node-id=11-3](https://www.figma.com/design/Ynqxjey3uifCdsue1ow8RJ/Untitled?node-id=11-3) · Web administración: [https://www.figma.com/design/Ynqxjey3uifCdsue1ow8RJ/Untitled?node-id=11-396](https://www.figma.com/design/Ynqxjey3uifCdsue1ow8RJ/Untitled?node-id=11-396) · Móvil estudiante: [https://www.figma.com/design/Ynqxjey3uifCdsue1ow8RJ/Untitled?node-id=13-3](https://www.figma.com/design/Ynqxjey3uifCdsue1ow8RJ/Untitled?node-id=13-3) · Móvil administración: [https://www.figma.com/design/Ynqxjey3uifCdsue1ow8RJ/Untitled?node-id=13-377](https://www.figma.com/design/Ynqxjey3uifCdsue1ow8RJ/Untitled?node-id=13-377)
Según docs/requirements.md, docs/business-rules.md y docs/decisions.md, la ficha orienta al canal institucional para comprobar la propiedad en privado. El canal concreto y las operaciones sobre usuarios siguen pendientes en FIND-12. Para esta revisión usar los marcos Web/Móvil, pues la demo HTML anterior aún simula reclamos internos. Pendientes la validación de dos personas y sus observaciones.

**César Gutierrez · 06/Dec/26 6:28 PM**

Guía vigente para la revisión del Sprint 1: usar los enlaces web y móvil de la descripción. Dos integrantes prueban publicación inmediata, coincidencias, chat y doble confirmación de entrega. En un caso aparte, envían un reporte desde el chat y verifican que el comité puede atenderlo. Anotar nombres, resultado y observaciones. La revisión humana y la confirmación de acceso de los cuatro siguen pendientes.

**César Gutierrez · 06/Dec/26 6:54 PM**

César Gutierrez acepta el prototipo web y móvil de Figma como entrega de diseño del Sprint 1. Para cerrar FIND-24 basta la revisión del responsable. La prueba con un segundo integrante y la confirmación individual de acceso de los cuatro quedan fuera de este cierre. Los enlaces «Probar web» y «Probar móvil» de la descripción son la referencia para FIND-27, FIND-28 y FIND-31. La implementación se valida en sus propias actividades.

**César Gutierrez · 07/Dec/26 12:57 AM**

César confirmó la revisión del diseño con Nilda. En el prototipo móvil se verificó el recorrido Ingresar como estudiante → Home → buscar mochila → chatear con Ana. En el comité se probó INC-024 → suspender la cuenta de prueba → volver al registro y ver «Suspendida». Estadísticas muestra tres indicadores y compara diciembre con noviembre. Los enlaces de la descripción abren la web, el móvil y las vistas del comité. Los datos de estas pruebas son ficticios. La conexión a Supabase se valida en las tareas de desarrollo.

**César Gutierrez · 07/Dec/26 9:48 AM**

Integrado en main: prototipo del recorrido de recuperación. PR [https://github.com/GutierrezCesar/findit/pull/6](https://github.com/GutierrezCesar/findit/pull/6) · Commit de merge 6e29b3c.


## Adjuntos

Sin adjuntos en la exportación.
