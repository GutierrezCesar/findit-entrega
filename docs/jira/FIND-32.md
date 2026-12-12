# FIND-32 · Coordinar la devolución por chat y confirmarla entre ambos estudiantes

- Responsable: César Gutierrez
- Reportó: César Gutierrez
- Estado: Listo
- Tipo: Task

## Descripción

Entregable. Desde una coincidencia o ficha, abrir el chat privado con el autor. Probar el reconocimiento del objeto con un detalle ficticio. Si falta información, continuar la conversación. Cuando las dos personas acuerden la entrega, quien devuelve registra Entregado y quien recibe registra Recibido. La primera confirmación queda pendiente de la otra. La segunda marca el objeto como Recuperado. Mantener mensajes y detalles privados fuera del catálogo y de las capturas. El comité interviene únicamente si alguien reporta un problema (FIND-31).

Cierre. Probar conversación sin acuerdo, una sola confirmación y ambas en cualquier orden. Al recargar se conserva el estado. Repetir una confirmación no duplica la devolución y un tercero no puede confirmar por ningún participante. Adjuntar PR, pruebas de permisos y evidencia antes y después.

Para entregar el cambio, aplica FIND-19. Trabaja en tu rama, enlaza el PR y adjunta las pruebas. Tras la aprobación independiente de la última versión y la resolución de observaciones, cualquier integrante con escritura puede integrar. Quien lo haga avisa en Jira y al equipo con el PR, el commit y la parte afectada.

## Comentarios

**César Gutierrez · 04/Dec/26 10:12 AM**

Pruebas para la devolución. Con un objeto ficticio usar un rasgo que nunca estuvo en el anuncio. Comprobar que un reclamo insuficiente mantiene abierto el reporte y que acreditar la propiedad por sí solo tampoco marca la devolución. Registrar Recuperado una sola vez tras la entrega confirmada. Adjuntar estados antes y después, sin la prueba privada.

**César Gutierrez · 10/Dec/26 11:09 PM**

FIND-32 · Doble confirmación de devolución en el chat
Revisar el PR #27 (a8d06d3), que reemplaza la propuesta del #26 y conserva el reporte de incidentes de FIND-31.
[https://github.com/GutierrezCesar/findit/pull/27](https://github.com/GutierrezCesar/findit/pull/27)

En Supabase local se probó con dos estudiantes, desde escritorio y móvil simulado. Conversar mantuvo abierto el aviso. La primera confirmación dejó la devolución pendiente y la segunda marcó el objeto como recuperado una sola vez. Se comprobaron ambos órdenes, recarga, reintentos, concurrencia y denegación a un tercero. Las tres capturas adjuntas muestran los estados sin exponer el chat privado.

Pasaron la reconstrucción con 16 migraciones, las pruebas de permisos, integridad y concurrencia, 96 pruebas de Node, 3 de navegador, lint y build.

Queda coordinar con Nilda la aplicación de 20261210230000_find32_delivery_status.sql en findit-dev antes del despliegue. No aplicar también la migración del #26.

Pasos y resultados detallados
[https://github.com/GutierrezCesar/findit/blob/a8d06d3dcd1ca4a7c632f0fbb8a31ae0f9efad6d/docs/find-32-evidencia-devolucion.md](https://github.com/GutierrezCesar/findit/blob/a8d06d3dcd1ca4a7c632f0fbb8a31ae0f9efad6d/docs/find-32-evidencia-devolucion.md)

**César Gutierrez · 11/Dec/26 9:43 AM**

PR #27 integrado en main en el commit 0c9eda365b027a4d845cac9857a3abc937e5bd85. La migración 20261210230000 quedó registrada en findit-dev tras verificar el respaldo.

Validación remota en PostgreSQL con los perfiles Estudiante de prueba A y B bajo el rol authenticated. El estado inicial estaba sin confirmaciones, la primera confirmación no marcó el objeto como recuperado y la segunda sí. Se rechazó una acción con el rol incorrecto y repetir las confirmaciones conservó la fecha de recuperación y las dos filas esperadas. La transacción se revirtió al terminar.

Falta verificar el recorrido desde el navegador con dos inicios de sesión independientes en el despliegue.
[https://github.com/GutierrezCesar/findit/pull/27](https://github.com/GutierrezCesar/findit/pull/27)

**César Gutierrez · 11/Dec/26 9:43 AM**

PR #27 integrado en main (0c9eda3). Migración 20261210230000 registrada. Prueba remota en PostgreSQL con los perfiles de estudiantes A y B: primera confirmación pendiente, segunda recuperada y reintentos sin duplicados ni cambios de fecha. Se rechazó una acción con rol incorrecto. La transacción se revirtió. Pendiente la prueba en navegador con dos sesiones. [https://github.com/GutierrezCesar/findit/pull/27](https://github.com/GutierrezCesar/findit/pull/27)


## Adjuntos

- 01-inicial.png · Autor sin identificar en el CSV · 10/Dec/26 11:08 PM
- 02-pendiente.png · Autor sin identificar en el CSV · 10/Dec/26 11:08 PM
- 03-recuperado.png · Autor sin identificar en el CSV · 10/Dec/26 11:08 PM
