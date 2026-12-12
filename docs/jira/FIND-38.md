# FIND-38 · Calcular y comprobar los totales de pérdidas, hallazgos y recuperaciones

- Responsable: Nilda
- Reportó: César Gutierrez
- Estado: Listo
- Tipo: Story

## Descripción

Entregable. Mostrar al administrador los totales de reportes perdidos, encontrados y recuperados a partir de Supabase. Documentar el ámbito de cada total y los estados que incluye según FIND-12. Una recuperación es un estado de un reporte que conserva su tipo.

Preparar dos pérdidas y dos hallazgos con FIND-21, con uno ya recuperado. Comprobar los valores iniciales, registrar primero una confirmación y verificar que el total de recuperaciones se mantiene. Completar la segunda confirmación de esa devolución desde FIND-32 y volver a consultar. Mostrar cero cuando la consulta válida no tenga datos y un mensaje distinto si la consulta falla.

Cierre. Para ese conjunto y ámbito se esperan 2 pérdidas, 2 hallazgos y 1 recuperación; tras la segunda devolución, 2 recuperaciones con los mismos totales por tipo. Probar acceso denegado como estudiante. Adjuntar PR, datos ficticios y tabla esperado/obtenido.

Para entregar el cambio, aplica FIND-19. Trabaja en tu rama, enlaza el PR y adjunta las pruebas. Tras la aprobación independiente de la última versión y la resolución de observaciones, cualquier integrante con escritura puede integrar. Quien lo haga avisa en Jira y al equipo con el PR, el commit y la parte afectada.

## Comentarios

**Nilda · 08/Dec/26 6:11 PM**

Validación final de FIND-38 completada en findit-dev.

* Migración 20261207000700 aplicada y registrada.
* Indicadores contrastados con consultas SQL.
* Filtros por mes y año verificados.
* Comparación mensual y estado sin datos correctos.
* Acceso administrativo autorizado y acceso de estudiantes denegado.
* Navegación y diseño responsive verificados.
* Pruebas de doble confirmación validadas previamente por César en Supabase local.
* PR aprobado e integrado en main.

PR:

[https://github.com/GutierrezCesar/findit/pull/17](https://github.com/GutierrezCesar/findit/pull/17)


Commit de integración: 9f72558.

No se identificaron problemas funcionales bloqueantes.


## Adjuntos

Sin adjuntos en la exportación.
