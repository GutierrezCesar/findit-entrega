# FIND-19 · Coordinar cada actividad de Jira con su rama, revisión y merge

- Responsable: César Gutierrez
- Reportó: Nilda
- Estado: Listo
- Tipo: Subtask
- Tarea principal: FIND-8

## Descripción

Dejar un rastro que cualquier integrante pueda seguir desde la tarjeta hasta el cambio integrado. Se usa Jira para el estado de la actividad y GitHub para el código o la documentación versionada.

Paso 1. Tras el sorteo, toma la tarjeta y muévela a En curso. Parte de main actualizada (git switch main y git pull --ff-only origin main). Crea una rama por actividad con git switch -c feat/FIND-27-formulario, sustituyendo la clave del ejemplo. Sube la rama con git push -u origin HEAD.

Paso 2. Abre el PR hacia main y enlázalo con la tarjeta en ambos sentidos. Indica qué cambió, cómo comprobarlo, resultados y quién revisa. Para cambios visuales adjunta el enlace de vista previa de Vercel si está disponible o pasos reproducibles y capturas móvil/escritorio. Pasa a En revisión. Cada integrante, incluido César, abre el PR de su actividad. Para un PR de un compañero se solicita la revisión de César como líder. Cualquiera de los otros dos compañeros puede revisar y aprobar sin esperar aviso de César. Cuando César es el autor, puede aprobar cualquiera de los otros tres. Basta una aprobación independiente de la última versión.

Paso 3. Si otro PR entró antes, guarda tus cambios en la rama, ejecuta git fetch origin y git merge origin/main desde tu rama. Si hay conflictos, resuélvelos con quien modificó esas líneas, añade solo los archivos resueltos, completa el commit y vuelve a probar. Sube la misma rama y pide nueva aprobación sobre la última versión.

Paso 4. Antes del merge debe constar la aprobación independiente, las pruebas satisfactorias y la resolución de observaciones. Cualquier integrante con permiso de escritura, incluido el autor, puede integrar desde GitHub después de que otra persona apruebe la última versión, pasen las pruebas y se atiendan las solicitudes de cambios. Quien integra avisa en la tarjeta de Jira y en el canal compartido del equipo. Incluye clave FIND, enlace al PR, commit integrado, módulo afectado y prueba que conviene repetir. Si dos PR afectan la misma parte, acuerden el orden de integración, actualicen el segundo y repitan sus pruebas. Quien empieza otra tarea actualiza main con git pull --ff-only origin main. Quien tiene trabajo abierto conserva su rama y vuelve al paso 3.

Cierre. Demostrar el recorrido con un PR piloto real. Abrir ambos enlaces, identificar el autor, el aprobador, la versión que se probó y el commit en main. Para actividades sin cambios de archivos usar evidencia revisada. Cerrar el sprint manualmente cuando todas las tarjetas y subtareas estén en Listo.

Referencia para la prueba. Usar el PR #1 de GutierrezCesar/findit y registrar su enlace al documentar la revisión.

Protección disponible. El plan actual del repositorio privado no admite aprobaciones obligatorias en el servidor. Cada integrante debe activar el control local de push descrito en el README al clonar. El equipo comprueba la revisión de la última versión en GitHub. Quien va a integrar lo indica en el PR antes de actuar.

## Comentarios

**César Gutierrez · 04/Dec/26 10:11 AM**

Cada integrante, incluido César, abre el PR de su actividad. Para un PR de un compañero se solicita la revisión de César como líder. Cualquiera de los otros dos compañeros puede revisar y aprobar sin esperar aviso de César. Cuando César es el autor, puede aprobar cualquiera de los otros tres. Basta una aprobación independiente de la última versión. Cualquier integrante con permiso de escritura, incluido el autor, puede integrar desde GitHub después de que otra persona apruebe la última versión, pasen las pruebas y se atiendan las solicitudes de cambios. Quien integra avisa en la tarjeta de Jira y en el canal compartido del equipo. Incluye clave FIND, enlace al PR, commit integrado, módulo afectado y prueba que conviene repetir. En caso de conflicto, actualizar la rama de la actividad y repetir la prueba antes de integrar. Los acuerdos o diseños se cierran con el entregable revisado. El sprint se completa manualmente con todas sus tarjetas y subtareas en Listo.

PR piloto de FindIt
[https://github.com/GutierrezCesar/findit/pull/1](https://github.com/GutierrezCesar/findit/pull/1)

**César Gutierrez · 04/Dec/26 10:50 AM**

Avance al 4 de diciembre de 2026. El PR piloto #1 ya contiene el README, el flujo de ramas, la plantilla de PR y los controles locales para main. Se probó que permiten trabajar en una rama de actividad y rechazan un commit o un push directo a main en el clon configurado. El PR sigue abierto, sin revisiones. El último commit comprobado es 73eaeb8.

Después del sorteo, empieza por el PR existente. Como César es el autor, uno de los otros tres integrantes debe abrir la última versión, reproducir las comprobaciones y registrar su revisión en GitHub. Si pide cambios, se atienden en la misma rama y se vuelve a revisar.

Con las pruebas satisfactorias y la última versión aprobada, cualquier integrante con escritura puede hacer el merge. Quien lo haga avisa aquí y en el canal del equipo con el enlace al PR, el commit que llegó a main y la parte afectada. Adjunta también quién revisó y el resultado de la prueba.

PR que debe revisarse
[https://github.com/GutierrezCesar/findit/pull/1](https://github.com/GutierrezCesar/findit/pull/1)

**César Gutierrez · 06/Dec/26 9:17 PM**

Cierre de FIND-19. César Gutiérrez abrió el PR #1 desde la rama codex/FIND-19-flujo-jira. Nilda Peralta escribió «Aprobado» en un comentario de GitHub e integró el cambio en main el 6 de diciembre de 2026. La última versión comprobada fue 73eaeb8 y el commit de integración es b7c2e0f.

El PR documenta que se pudo hacer commit y push en la rama de trabajo y que los controles locales bloquearon los intentos directos sobre main. Los cambios cubren el README, el flujo de colaboración, la plantilla de PR y los controles de Git. La sección Desarrollo de esta tarjeta muestra la rama, los commits y el PR integrado.



[https://github.com/GutierrezCesar/findit/pull/1](https://github.com/GutierrezCesar/findit/pull/1)


## Adjuntos

Sin adjuntos en la exportación.
