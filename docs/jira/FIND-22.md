# FIND-22 · Versionar las migraciones SQL y reproducir el esquema de desarrollo

- Responsable: Nilda
- Reportó: Nilda
- Estado: Listo
- Tipo: Subtask
- Tarea principal: FIND-9

## Descripción

Entregable. Convertir el modelo de FIND-21 en migraciones SQL ordenadas en Git. Acordar con FIND-23 dónde se versionan las políticas para que dos personas no creen dos versiones de la misma tabla o política.

Incluir tablas, claves y restricciones acordadas. Documentar la herramienta y los pasos exactos para aplicarlas en un entorno local o de prueba vacío, comprobar el historial y cargar datos ficticios. Una migración ya aplicada se corrige mediante otra migración. Mantener intactos los datos del proyecto compartido durante la prueba de reconstrucción.

Cierre. Un segundo integrante reconstruye el esquema desde Git y lo compara con FIND-21. Adjuntar el PR, la secuencia de ejecución, la versión aplicada y el resultado de una inserción válida y otra rechazada.

Para entregar el cambio, aplica FIND-19. Trabaja en tu rama, enlaza el PR y adjunta las pruebas. Tras la aprobación independiente de la última versión y la resolución de observaciones, cualquier integrante con escritura puede integrar. Quien lo haga avisa en Jira y al equipo con el PR, el commit y la parte afectada.

## Comentarios

**César Gutierrez · 07/Dec/26 4:46 PM**

Validación independiente de FIND-22. En Supabase local se reconstruyó el esquema con las migraciones 20261207000100 y 20261207000200 y se cargó supabase/seed.sql. Se comparó con el modelo de FIND-21. Al ejecutar supabase/tests/integrity.sql se guardó un aviso válido con su autor y se rechazó uno sin título. La prueba terminó con código 0. Con supabase/tests/concurrency.mjs dos conversaciones compitieron por el mismo aviso: solo una obtuvo la reserva y las dos confirmaciones autorizadas produjeron una sola recuperación. Código 0. PR #13 integrado en main, commit 22e5f4e. Evidencia: [https://github.com/GutierrezCesar/findit/pull/13#pullrequestreview-6226758496](https://github.com/GutierrezCesar/findit/pull/13#pullrequestreview-6226758496)


## Adjuntos

Sin adjuntos en la exportación.
