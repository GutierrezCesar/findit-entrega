# FIND-35 — Guion e índice de entrega

Usar dos estudiantes de prueba y una cuenta del comité. Los objetos y los mensajes de la demostración son ficticios.

## Índice para el supervisor

| Recurso | Enlace o estado |
| --- | --- |
| Tablero y seguimiento | [Proyecto FindIt](https://nildajob01.atlassian.net/browse/FIND) · [FIND-35](https://nildajob01.atlassian.net/browse/FIND-35) |
| Código | [Repositorio FindIt](https://github.com/GutierrezCesar/findit) |
| Acuerdos de alcance | [FIND-12](https://nildajob01.atlassian.net/browse/FIND-12) |
| Ejemplo ODD | [FIND-18](https://nildajob01.atlassian.net/browse/FIND-18) |
| Pruebas de aceptación | [FIND-39 y sus evidencias](https://nildajob01.atlassian.net/browse/FIND-39). Matriz definitiva pendiente de consolidación. |
| Despliegue web y PWA | [FindIt en producción](https://project-u01er.vercel.app/) · [Vercel](https://vercel.com/cesars-projects-43ccbda0/findit/DpAyEsmoxCMfCTx1K2ohMuH9Vdz3) · `f9339f32f938f06a09590e1d0c1a3c1d8cc24b49` · [FIND-34](https://nildajob01.atlassian.net/browse/FIND-34). Pantalla inicial comprobada. Aceptación integral pendiente. |

Acceso del supervisor pendiente de comprobar. César coordina la comprobación y solicita que el supervisor abra Jira y GitHub con su propia cuenta y registrar quién lo verificó, cuándo y qué enlaces abrieron.

## Guion de la demostración

1. **Elissa — Acceso y catálogo.** Iniciar sesión como estudiante A. Publicar «Mochila azul de prueba» como pérdida, con fecha y descripción ficticias. Mostrar el aviso en Home y en Mis publicaciones.
2. **César — Hallazgo y coincidencias.** En otra sesión, publicar el mismo objeto como hallazgo con el estudiante B. Mostrar la coincidencia de tipo opuesto y abrir el chat privado. Usar una foto ficticia para explicar la evidencia de FIND-30.
3. **César — Devolución.** En el chat acordar la entrega. B marca **Entregado** y ambos verifican que sigue pendiente. A marca **Recibido**. Recargar las dos sesiones y comprobar que aparece **Recuperado**. El flujo integrado está en el [PR #27](https://github.com/GutierrezCesar/findit/pull/27).
4. **César y Nilda — Reporte al comité.** En una conversación de prueba aparte, César muestra cómo reportar un mensaje con un motivo ficticio. Nilda abre el caso con la cuenta del comité y muestra cómo se atiende. Si se ensaya la cancelación, comprobar que no se crea un incidente.
5. **Nilda — Estadísticas.** Mostrar el mes y su comparación. Explicar cuándo se cuenta una recuperación. **Elissa** cierra abriendo FindIt desde el ícono instalado y verificando la navegación.

Nilda confirmó su tramo de incidentes y estadísticas al [aprobar el PR #31](https://github.com/GutierrezCesar/findit/pull/31#pullrequestreview-6310922639). En el ensayo, cada integrante explica una decisión, reproduce una prueba y muestra una revisión que aportó.

## Evidencia individual

| Integrante | Tarjeta y aporte | Prueba para reproducir | Revisión de otro PR |
| --- | --- | --- | --- |
| Víctor | [FIND-31](https://nildajob01.atlassian.net/browse/FIND-31) · [PR #23](https://github.com/GutierrezCesar/findit/pull/23), aporte inicial a incidentes. El [PR #26](https://github.com/GutierrezCesar/findit/pull/26) queda como antecedente de devolución. | Reportar un mensaje y comprobar que llega al comité. | Pendiente de enlazar su revisión. |
| César | [FIND-30](https://nildajob01.atlassian.net/browse/FIND-30) · [PR #20](https://github.com/GutierrezCesar/findit/pull/20), fotos de avisos. | Publicar con foto y comprobar que una foto privada queda limitada a su propietario. | [Revisión del PR #25](https://github.com/GutierrezCesar/findit/pull/25#pullrequestreview-6309243451). |
| Nilda | [FIND-38](https://nildajob01.atlassian.net/browse/FIND-38) · [PR #17](https://github.com/GutierrezCesar/findit/pull/17), estadísticas. | Elegir mes y año y mostrar la comparación con el mes anterior. | [Revisión del PR #23](https://github.com/GutierrezCesar/findit/pull/23#pullrequestreview-6289721680). |
| Elissa | [FIND-25](https://nildajob01.atlassian.net/browse/FIND-25) · [PR #18](https://github.com/GutierrezCesar/findit/pull/18), catálogo con Supabase. | Ingresar como estudiante y comprobar que Home carga el catálogo. | [Aprobación del PR #21](https://github.com/GutierrezCesar/findit/pull/21#pullrequestreview-6270567248). |

## CA-10 — Evidencia del equipo

| Dato | Resultado |
| --- | --- |
| Entorno | [Preview de Vercel](https://findit-aazmr578b-cesars-projects-43ccbda0.vercel.app/) conectado a findit-dev |
| SHA desplegado | `963139dbd48ac63aadddeef048b433fb2775b6ee` |
| Primera confirmación | **Recibido**. El aviso de prueba «Paraguas amarillo» quedó pendiente de entrega. |
| Segunda confirmación | **Entregado**. La devolución pasó a **Recuperado**. |
| Recarga | Ambas sesiones conservaron **Recuperado**. El comentario de César en [FIND-39](https://nildajob01.atlassian.net/browse/FIND-39) contiene dos capturas. |

Como referencia complementaria, Víctor reportó en la URL de demo que el estado no cambió sin confirmaciones, que quedó pendiente tras marcar **Entregado** y que pasó a **Recuperado** al marcar **Recibido**. En ese reporte quedan sin confirmar el SHA desplegado, la recarga, el reintento y el acceso de un tercero.

## Antes de cerrar FIND-35

- [ ] Registrar el enlace de una revisión realizada por Víctor si existe. Confirmar con el equipo el reparto actualizado, con César a cargo de la devolución y del reporte desde la cuenta estudiantil.
- [ ] Registrar quién comprobó los permisos del supervisor y el resultado.
- [x] Registrar la URL y el SHA publicados y comprobar que carga la pantalla inicial.
- [ ] Incorporar la matriz definitiva de FIND-39 y confirmar que el despliegue de FIND-34 supera la aceptación final.
- [ ] Ensayar desde la URL final y desde el ícono PWA. Adjuntar a FIND-35 el guion y el resultado del ensayo.
