# FIND-28 · Mostrar el catálogo y el detalle de los reportes visibles

- Responsable: Elissa
- Reportó: César Gutierrez
- Estado: Listo
- Tipo: Task

## Descripción

Entregable. Lista navegable y ficha individual que muestren tipo, nombre, categoría, ubicación, fecha, estado y foto según las reglas de FIND-12. Los avisos publicados se ven de inmediato. Desde la ficha o una coincidencia, abrir el chat privado con el autor para hablar del objeto. El catálogo solo muestra los datos públicos.

Preparar ejemplos ficticios de cada estado y después consultar Supabase. Diseñar carga, lista vacía, error de consulta y detalle inexistente o inaccesible. Probar tanto la navegación desde la lista como la apertura directa del enlace. Coordinar filtros con FIND-29 e imágenes con FIND-30.

Cierre. En móvil y escritorio se abre un reporte visible. Otra cuenta no obtiene un reporte privado mediante su URL ni recibe datos personales o detalles de verificación. Adjuntar PR, enlace de prueba o capturas y resultado de las dos consultas.

Para entregar el cambio, aplica FIND-19. Trabaja en tu rama, enlaza el PR y adjunta las pruebas. Tras la aprobación independiente de la última versión y la resolución de observaciones, cualquier integrante con escritura puede integrar. Quien lo haga avisa en Jira y al equipo con el PR, el commit y la parte afectada.Entregable. Lista navegable y ficha individual que muestren tipo, nombre, descripción del objeto y del lugar, fecha, estado y foto según las reglas de FIND-12. Los avisos publicados se ven de inmediato. Desde la ficha o una coincidencia, abrir el chat privado con el autor para hablar del objeto. El catálogo solo muestra los datos públicos.

Preparar ejemplos ficticios de cada estado y después consultar Supabase. Diseñar carga, lista vacía, error de consulta y detalle inexistente o inaccesible. Probar tanto la navegación desde la lista como la apertura directa del enlace. Coordinar filtros con FIND-29 e imágenes con FIND-30.

Cierre. En móvil y escritorio se abre un reporte visible. Otra cuenta no obtiene un reporte privado mediante su URL ni recibe datos personales o detalles de verificación. Adjuntar PR, enlace de prueba o capturas y resultado de las dos consultas.

Para entregar el cambio, aplica FIND-19. Trabaja en tu rama, enlaza el PR y adjunta las pruebas. Tras la aprobación independiente de la última versión y la resolución de observaciones, cualquier integrante con escritura puede integrar. Quien lo haga avisa en Jira y al equipo con el PR, el commit y la parte afectada.

## Comentarios

**César Gutierrez · 04/Dec/26 10:12 AM**

Prueba de integración. Leer el catálogo y el detalle desde Supabase con las reglas de visibilidad aprobadas en FIND-12. Verificar un enlace directo desde otra cuenta y confirmar que no expone identidad ni prueba privada. Registrar resultado tras recargar.

**Elissa · 10/Dec/26 12:18 PM**

[~accountid:712020:4b5ac15d-0dd2-4f1e-81d0-00c4d93e8092] Se completó la implementación de *FIND-28: Mostrar el catálogo y el detalle de los reportes visibles*.

*Entregables:*

* Implementación del catálogo de reportes públicos y navegación al detalle.
* Visualización de la información pública del reporte.
* Manejo de estados de carga, error, lista vacía y reporte no disponible.
* Acceso al chat privado desde el detalle.
* Protección de información privada mediante consultas RPC y validaciones de permisos.

*Validaciones realizadas:*

* 58/58 pruebas unitarias aprobadas.
* 24/24 pruebas de usabilidad con Playwright aprobadas.
* Lint y build aprobados.
* Pruebas de permisos ejecutadas en una instancia local aislada de Supabase.

*Rama:* {{codex/FIND-28-catalogo-detalle-reportes}}
*Commit:* {{e1de005}}
*PR:* [https://github.com/GutierrezCesar/findit/pull/24](https://github.com/GutierrezCesar/findit/pull/24)

El PR queda pendiente de revisión y aprobación independiente. No se ha realizado el merge.


## Adjuntos

Sin adjuntos en la exportación.
