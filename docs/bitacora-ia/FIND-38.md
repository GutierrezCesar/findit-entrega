# Bitácora de IA

## FIND-38 · Backend de estadísticas · 2026-12-08

- **Mi aporte** — Pruebas del adaptador antes de implementarlo, RPC de agregados mensuales y pruebas SQL de permisos, límites de calendario y doble confirmación. La revisión posterior añadió comprobaciones del ejecutor restringido y del reintento de la segunda confirmación.
- **Alcance acordado** — Backend de solo lectura para perfiles administrativos activos. El cálculo reproduce provisionalmente el calendario y el ámbito de FIND-21. La interfaz y los cambios remotos quedan fuera de esta etapa.
- **Entregable** — Rama `feat/FIND-38-estadisticas`, migración `20261207000700` y [contrato y comandos locales](../../supabase/FIND-38.md). [Tarjeta FIND-38](https://nildajob01.atlassian.net/browse/FIND-38)
- **Comprobación** — Las pruebas Node del adaptador y la lógica pasaron. La revisión estática contrastó la versión de la migración, los permisos, la respuesta agregada y la fecha registrada por la segunda confirmación. Quedan pendientes la reconstrucción y las pruebas SQL y de API en Supabase local.
- **Revisión y apoyo** — Validación local y revisión humana previstas con César.
