# FIND-18 · Registrar un ejemplo real del flujo ODD desde la autorización hasta la prueba

- Responsable: César Gutierrez
- Reportó: Nilda
- Estado: Listo
- Tipo: Subtask
- Tarea principal: FIND-8

## Descripción

Entregable. En docs/odd-workflow.md documentar una actividad real y enlazar su tarjeta y su PR. Identificar qué autorizó el equipo y qué parte realizó la persona que defenderá el trabajo.

Registrar exploración de archivos, incertidumbre y resolución humana, complejidad, funcionalidad acordada, implementación incremental, prueba y revisión. Usar un caso concreto, por ejemplo limitar los datos del catálogo, con el resultado antes y después.

Cierre. Otro integrante sigue los enlaces y localiza una decisión tomada por humanos, un cambio revisado y una prueba repetible. Adjuntar el ejemplo y una lección que se pueda explicar en FIND-35.

Para entregar el cambio, aplica FIND-19. Trabaja en tu rama, enlaza el PR y adjunta las pruebas. Tras la aprobación independiente de la última versión y la resolución de observaciones, cualquier integrante con escritura puede integrar. Quien lo haga avisa en Jira y al equipo con el PR, el commit y la parte afectada.

## Comentarios

**César Gutierrez · 04/Dec/26 10:12 AM**

Ejemplo ODD. Documentar una actividad real desde la autorización del agente, exploración, duda y decisión humana hasta la revisión y las pruebas. Guardar en Jira la decisión, el enlace al PR y la evidencia con datos ficticios.

**César Gutierrez · 06/Dec/26 9:34 PM**

Validación del autor para el cierre de FIND-18. César Gutiérrez autorizó reproducir el caso de FIND-17 y acepta estos resultados como evidencia de cierre en Jira. El ejemplo está en docs/ejemplo-odd.md del PR #3.

Decisión del caso: se limitó el cambio a AGENTS.md para aclarar que T01 corresponde a FIND-12.

Pruebas ejecutadas en el clon de FindIt sobre el commit 0c360a6:

# git show --format= --name-only 0c360a6 devolvió únicamente AGENTS.md (código de salida 0).
# git diff --check 0c360a6^ 0c360a6 terminó sin salida (código 0): Git no detectó errores de espacios en el cambio.

Lección para FIND-35: enlazar la decisión de Jira y guardar el commit exacto permite que otra persona compruebe qué se autorizó y qué archivos se modificaron, incluso si la rama avanza.



[https://github.com/GutierrezCesar/findit/pull/3](https://github.com/GutierrezCesar/findit/pull/3)

**César Gutierrez · 07/Dec/26 9:48 AM**

Integrado en main: caso reproducible de ODD. PR [https://github.com/GutierrezCesar/findit/pull/3](https://github.com/GutierrezCesar/findit/pull/3) · Commit de merge 5667c68.


## Adjuntos

Sin adjuntos en la exportación.
