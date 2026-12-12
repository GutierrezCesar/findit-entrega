# FIND-23 · Probar en Supabase qué puede leer y cambiar cada rol

- Responsable: Nilda
- Reportó: Nilda
- Estado: Listo
- Tipo: Subtask
- Tarea principal: FIND-9

## Descripción

Resultado. Aplicar políticas de acceso por fila (RLS) para perfiles y reportes según FIND-12 y FIND-14. Versionar los cambios con FIND-22 y acordar con FIND-30 las reglas de acceso a Storage.

Crear una matriz de acciones por rol. Con dos estudiantes y un administrador ficticios verificar crear reporte propio, consultar catálogo, consultar historial privado, cambiar autor o rol, abrir un chat como participante, reportar un problema, revisar el contexto reportado como comité y confirmar únicamente la propia entrega o recepción. Ejecutar las pruebas con la sesión real de cada rol, incluida una operación denegada enviada directamente a Supabase.

Cierre. Los resultados coinciden con la matriz y con las reglas de visibilidad. Un tercero no puede leer una conversación ajena ni confirmar por otro estudiante. Una sola confirmación no marca Recuperado. El comité accede al contexto reportado. Verificar la denegación de acceso al chat ordinario y del intento de elevar el propio rol. Entregar PR, matriz y registro de las pruebas a FIND-31, FIND-32, FIND-36 y FIND-37.

Para entregar el cambio, aplica FIND-19. Trabaja en tu rama, enlaza el PR y adjunta las pruebas. Tras la aprobación independiente de la última versión y la resolución de observaciones, cualquier integrante con escritura puede integrar. Quien lo haga avisa en Jira y al equipo con el PR, el commit y la parte afectada.

## Comentarios

**César Gutierrez · 07/Dec/26 4:46 PM**

Verificación de la corrección e9d6e76 del PR #14 en Supabase local. Las cuatro primeras migraciones se aplicaron. La quinta (20261207000500, línea 6) intentó crear por segunda vez el esquema findit_private. PostgreSQL detuvo la reconstrucción con SQLSTATE 42P06 antes del seed. Queda corregir esa sentencia, reconstruir desde cero y ejecutar permissions.mjs para comprobar la publicación del estudiante activo y la matriz de permisos. Revisión: [https://github.com/GutierrezCesar/findit/pull/14#pullrequestreview-6230173350](https://github.com/GutierrezCesar/findit/pull/14#pullrequestreview-6230173350)

**César Gutierrez · 07/Dec/26 5:01 PM**

Validación del commit c8e3866 en Supabase local. Pasaron las cinco migraciones desde cero y tras el reset. permissions.mjs terminó con código 0: el estudiante activo pudo publicar y se verificaron los permisos de chat, fotos, evidencias y comité. concurrency.mjs terminó con código 0: solo una conversación obtuvo la reserva y las dos confirmaciones autorizadas generaron una única recuperación. El PR #14 quedó aprobado. Evidencia: [https://github.com/GutierrezCesar/findit/pull/14#pullrequestreview-6230383560](https://github.com/GutierrezCesar/findit/pull/14#pullrequestreview-6230383560)

**Nilda · 07/Dec/26 5:07 PM**

[FIND-23] ya está en main · PR #14 · SHA: dacd910.

PR:

[https://github.com/GutierrezCesar/findit/pull/14](https://github.com/GutierrezCesar/findit/pull/14)

Cambios integrados:

* Políticas RLS y permisos por rol.
* Protección de conversaciones y archivos privados.
* Operaciones autorizadas de devolución e incidentes.
* Matriz de permisos y pruebas automatizadas.

Validación realizada por César:

* Reconstrucción satisfactoria de las cinco migraciones.
* permissions.mjs: código 0.
* concurrency.mjs: código 0.
* Pruebas satisfactorias con sesiones reales.

Si tu rama utiliza la base de datos, incorpora origin/main y verifica las operaciones correspondientes.

Queda pendiente coordinar la aplicación de las migraciones al entorno compartido findit-dev.


## Adjuntos

Sin adjuntos en la exportación.
