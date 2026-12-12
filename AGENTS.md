# Instrucciones para agentes de FindIt

- Lee el README, la tarjeta de Jira y las secciones pertinentes en `docs/` antes de cambiar archivos.
- Trabaja dentro del alcance de la tarjeta. Usa ejemplos ficticios o adaptadores simulados para avanzar mientras se configura Supabase.
- Para cambios de frontend, sigue las convenciones de arquitectura, reutilización y ubicación de pruebas en [docs/frontend.md](docs/frontend.md).
- Si falta una decisión de negocio, registra la duda en Jira y consulta el acuerdo de T01 antes de cerrar la tarea.
- Usa una rama por tarea, incluye la clave real en el commit y el PR y sigue FIND-19. Deja el PR abierto para revisión humana. César es el revisor principal. En un PR de un compañero, cualquiera de los otros dos puede aprobar sin esperar aviso de César. Si César es el autor, lo revisa otro integrante. Con la aprobación independiente y las pruebas de la última versión, cualquier integrante con escritura puede integrar. Quien integra avisa en Jira y al equipo.
- Guarda la evidencia de cierre en Jira. Usa cuentas y objetos ficticios para demostraciones.
- Mantén `.env.local`, claves privilegiadas y datos personales fuera del repositorio. Actualiza `.env.example` solo con nombres de variables y marcadores.

## Prueba con una tarjeta

Antes de editar, anota la clave, los archivos que cubriría el cambio, el resultado esperado y quién revisará el PR. La referencia T01 corresponde a [FIND-12](https://nildajob01.atlassian.net/browse/FIND-12), donde el equipo valida las decisiones del producto. Para las reglas de integración consulta [FIND-19](https://nildajob01.atlassian.net/browse/FIND-19).

Para probar la guía con FIND-17, un compañero lee esta versión y responde en la tarjeta qué archivo modificaría, cómo demostraría que la aclaración funciona y quién revisaría un PR de César. El archivo previsto es `AGENTS.md`. El cierre requiere el PR, un ejemplo de la indicación anterior y su aclaración, y el resultado de la prueba hecha por el compañero. Otro integrante revisa la última versión.

Si una tarjeta incluye una migración, comprueba en una base de desarrollo reproducible que se aplica desde el esquema anterior y conserva los datos ficticios esperados. Si cambia permisos, prueba con cuentas ficticias una operación permitida y otra denegada. Registra el resultado esperado y el observado en el PR.
