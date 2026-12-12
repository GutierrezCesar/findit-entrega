# Bitácora de IA

## FIND-38 · Frontend de estadísticas · 2026-12-08

- **Mi aporte** — Vista responsive de totales y gráficos con el selector de mes y año. Integra la RPC mediante el adaptador de estadísticas y reutiliza el acceso, navegación y tokens de FIND-37.
- **Alcance acordado** — Agregados de RF-14 con el criterio provisional de FIND-21. La distribución compara publicaciones perdidas y encontradas. Las recuperaciones se comparan por el mes de la segunda confirmación.
- **Entregable** — Rama `feat/FIND-38-estadisticas` y [guía de frontend](frontend.md#find-38). [Tarjeta FIND-38](https://nildajob01.atlassian.net/browse/FIND-38)
- **Comprobación** — Pasaron 50 pruebas Node, las cuatro pruebas de estadísticas y las tres regresiones de usuarios en Edge, ESLint, el build y la revisión del diff. Sin desbordamiento a 320, 390, 768, 1024 y 1440 px. La validación de extremo a extremo con cuentas y datos ficticios requiere Supabase local.

## FIND-37 · Integración administrativa · 2026-12-08

- **Mi aporte** — Integré el registro con el cliente y la sesión de FIND-27. Resolví el conflicto existente de rutas y retiré el acceso administrativo de demostración de la aplicación.
- **Alcance acordado** — Consulta, suspensión y solicitud de recuperación mediante el backend existente. Las RPC y la función Edge conservan la autorización del comité en el servidor.
- **Entregable** — Rama `feat/FIND-37-gestion-usuarios` y [contrato e instrucciones de integración](../supabase/FIND-37.md). [Tarjeta FIND-37](https://nildajob01.atlassian.net/browse/FIND-37)
- **Comprobación** — Pasaron 12 pruebas de usuarios y del adaptador, tres pruebas en Edge con respuestas de Supabase simuladas, ESLint, el build y la revisión del diff. Se reutiliza la evidencia de César para migraciones, permisos y recuperación aislada. Queda pendiente la prueba de la pantalla contra Supabase local con una sesión real.
- **Revisión y apoyo** — Revisión humana prevista con César.

## FIND-37 · Frontend administrativo · 2026-12-07

- **Mi aporte** — Lógica y datos ficticios para el registro, ficha, incidente, suspensión y solicitud de recuperación. Interfaz responsive con un layout y sidebar configurables. Revisión del diff completo, incluidos archivos nuevos, y documentación de reutilización.
- **Alcance acordado** — Datos ficticios, sin conexión con Supabase. Reactivación, asignación de roles y FIND-38 quedan fuera de esta etapa.
- **Entregable** — Rama `feat/FIND-37-gestion-usuarios` y [guía de frontend](frontend.md). [Tarjeta FIND-37](https://nildajob01.atlassian.net/browse/FIND-37)
- **Comprobación** — Las pruebas de Node, el build, ESLint y la revisión del diff pasan. La validación previa en navegador comprobó el recorrido ficticio, el colapso del menú, los tooltips por foco, la selección en vistas internas y la salida en móvil.
- **Revisión y apoyo** — Se corrigió la reapertura de confirmaciones al navegar con el historial y se aisló la respuesta de una escritura de la vista abandonada. La suite de navegador cubre el historial, una suspensión completada después de volver al registro y un error tardío tras volver al mismo incidente. [Instrucciones de reproducción](frontend.md#navegación-y-escrituras). Revisión humana pendiente.

- **Ajuste responsive** — El sidebar compartido pasa a un drawer modal bajo `56rem` y conserva el colapso en escritorio. El layout reutiliza la misma navegación y sus tokens. [Comportamiento y validación responsive](frontend.md#tokens-estilos-y-responsive)
