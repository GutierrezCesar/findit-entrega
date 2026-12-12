# FIND-15 · Definir el contrato de reportes entre React y Supabase

- Responsable: Elissa
- Reportó: Nilda
- Estado: Listo
- Tipo: Subtask
- Tarea principal: FIND-7

## Descripción

Entregable. Versionar docs/architecture.md con un diagrama React/Vite, Supabase Auth, Postgres, Storage y Vercel. Acordar con FIND-21 los nombres y tipos de campos antes de conectar pantallas.

Especificar los datos de entrada y salida al publicar un aviso, listar y filtrar el catálogo, consultar objetos similares y abrir el chat con su autor. Incluir el envío de un incidente al comité y las dos confirmaciones independientes de entrega. Incluir un ejemplo ficticio válido, uno con campo faltante, una lista vacía y un acceso denegado. Indicar dónde viven los datos de verificación privados y qué información recibe el catálogo.

Cierre. Un integrante de frontend puede usar el ejemplo sin acceso al backend y otro puede reproducir la respuesta con los datos de prueba. Adjuntar el PR, el diagrama y la revisión del contrato por ambas partes.

## Comentarios

**César Gutierrez · 04/Dec/26 10:11 AM**

Entregable para trabajar en paralelo. En docs/architecture.md incluir el contrato entre React y Supabase para reportes, fotos, autenticación y roles. Indicar campos mínimos, estados, respuesta vacía y error. Compartir un ejemplo ficticio que permita construir una pantalla antes de disponer del backend.

**Elissa · 07/Dec/26 1:42 AM**

*Pull Request:* [[https://github.com/GutierrezCesar/findit/pull/8](https://github.com/GutierrezCesar/findit/pull/8) ]

*Rama:* {{codex/FIND-07-comunicacion-supabase-vercel}}

*Commit:* {{bb06d63}}

*Mi aporte:*

* Actualicé {{docs/architecture.md}} con el diagrama de arquitectura.
* Creé {{docs/data-contract.md}} con el contrato de datos, operaciones, respuestas, errores y consideraciones de privacidad.

*Comprobación:*

* {{git diff --check}} ejecutado sin errores.
* Cambios publicados en GitHub.
* Pull Request creado hacia {{main}}.
* Revisión solicitada a César Gutiérrez.

*Estado:* Pendiente de revisión y aprobación.

**César Gutierrez · 07/Dec/26 9:48 AM**

Integrado en main: contrato de reportes con Supabase. PR [https://github.com/GutierrezCesar/findit/pull/8](https://github.com/GutierrezCesar/findit/pull/8) · Commit de merge d5d9fb9.


## Adjuntos

Sin adjuntos en la exportación.
