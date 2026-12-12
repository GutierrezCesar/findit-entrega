# FIND-21 · Modelar perfiles y reportes y preparar datos ficticios comunes

- Responsable: Nilda
- Reportó: Nilda
- Estado: Listo
- Tipo: Subtask
- Tarea principal: FIND-9

## Descripción

Entregable. Definir en docs/database.md el modelo que usarán las migraciones de FIND-22. Acordar con FIND-15 identificadores, tipos, campos obligatorios, autor, tipo de reporte, categoría, ubicación, fecha del incidente, estado y referencia opcional de foto. Separar datos públicos y privados según FIND-12.

Relacionar cuentas, perfiles, avisos, conversaciones privadas, mensajes, confirmaciones de entrega e incidentes reportados. Distinguir el aviso publicado del incidente que revisa el comité. Preparar dos autores ficticios, ambos tipos de reporte con coincidencias de tipo opuesto y ejemplos con cero, una y dos confirmaciones de entrega. Anotar qué registros debe devolver una búsqueda, qué ve cada autor y cuáles son los totales administrativos. Compartir el mismo conjunto con FIND-27, FIND-28, FIND-29, FIND-36 y FIND-38.

Cierre. Las tablas y relaciones se verifican en desarrollo una vez aplicada FIND-22. Un registro válido conserva su autor y un dato obligatorio ausente da el error previsto. Adjuntar esquema revisado, ejemplos y una consulta reproducible con resultado esperado.

Para entregar el cambio, aplica FIND-19. Trabaja en tu rama, enlaza el PR y adjunta las pruebas. Tras la aprobación independiente de la última versión y la resolución de observaciones, cualquier integrante con escritura puede integrar. Quien lo haga avisa en Jira y al equipo con el PR, el commit y la parte afectada.

## Comentarios

**César Gutierrez · 04/Dec/26 10:12 AM**

Ejemplo común para trabajo paralelo. Entregar un conjunto ficticio reproducible con dos autores, ambos tipos de objeto y todos los estados acordados. Incluir los resultados esperados de búsqueda y estadísticas. Usarlo en FIND-29, FIND-36, FIND-38 y FIND-39.

**Nilda · 07/Dec/26 11:22 AM**

[FIND-21] ya está en main · PR #12 · SHA: 381dde8.

PR:

[https://github.com/GutierrezCesar/findit/pull/12](https://github.com/GutierrezCesar/findit/pull/12)

Archivo modificado: docs/database.md.

Si tu rama afecta el modelo de datos, incorpora origin/main y verifica los campos, relaciones y consultas correspondientes.

La validación en Supabase queda pendiente de FIND-22 y FIND-23.

**César Gutierrez · 07/Dec/26 4:46 PM**

Validación de FIND-21 en Supabase local, con las dos migraciones de FIND-22 y los datos ficticios del repositorio. Se comprobaron las siete tablas de la aplicación, RLS habilitada en las siete y 16 claves foráneas. Los dos autores tienen tres avisos cada uno. La búsqueda «mochila» de docs/database.md devolvió E1 (perdido) y E2 (encontrado). Los totales de perdidos, encontrados y recuperados coincidieron con el modelo: diciembre 2026 (1, 1, 1) y enero 2027 (2, 2, 1). Un aviso válido conservó su autor y se rechazó otro sin título. Estas consultas se ejecutaron como propietario de la base local. Los permisos por sesión se verifican por separado en FIND-23. Modelo y consultas: [https://github.com/GutierrezCesar/findit/blob/381dde8/docs/database.md](https://github.com/GutierrezCesar/findit/blob/381dde8/docs/database.md)


## Adjuntos

Sin adjuntos en la exportación.
