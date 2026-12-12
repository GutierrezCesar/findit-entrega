# FIND-27 · Crear reportes de objetos perdidos y encontrados desde web o celular

- Responsable: César Gutierrez
- Reportó: César Gutierrez
- Estado: Listo
- Tipo: Task

## Descripción

Entregable. Formulario web y móvil del estudiante. Seleccionar el tipo en un desplegable, indicar nombre, seleccionar la fecha en calendario y describir el objeto y el lugar en un solo texto. Retirar categoría y ubicación como campos separados. Asociar el aviso al usuario autenticado y publicar de inmediato en Home y Mis publicaciones. La foto opcional corresponde a FIND-30.

Desarrollo. Jira enlaza el PR #4 con el adaptador ficticio. Revisar ese avance antes de iniciar otra implementación. Integrar con findit-dev y coordinar el contrato de FIND-21 y la sesión de FIND-25. Validar obligatorios, errores y envío en curso; impedir duplicados al pulsar dos veces.

Coincidencias y cierre. Crear una pérdida y un hallazgo con cuentas de prueba, recargar y verificar persistencia en FIND-36 y visibilidad desde otra cuenta. Buscar coincidencias del tipo opuesto por objeto, abrir el chat con su autor y probar el caso vacío. Un envío inválido no crea registros. Adjuntar PR y evidencias web/móvil según FIND-19.

Prototipos de referencia: [Inicio web](https://www.figma.com/proto/Ynqxjey3uifCdsue1ow8RJ/FindIt?node-id=157-2&page-id=4%3A2&scaling=scale-down) · [Inicio móvil](https://www.figma.com/proto/Ynqxjey3uifCdsue1ow8RJ/FindIt?node-id=154-2&page-id=5%3A2&scaling=scale-down) · [Dashboard del comité](https://www.figma.com/proto/Ynqxjey3uifCdsue1ow8RJ/FindIt?node-id=29-122&page-id=4%3A2&scaling=scale-down) · [Estadísticas](https://www.figma.com/proto/Ynqxjey3uifCdsue1ow8RJ/FindIt?node-id=29-162&page-id=4%3A2&scaling=scale-down).

## Comentarios

**César Gutierrez · 04/Dec/26 10:12 AM**

Prueba de integración. Usar findit-dev al cierre. Crear ambos tipos, recargar y comprobar que los registros persisten en Mis reportes (FIND-36). El adaptador ficticio sirve para construir mientras se preparan FIND-21 y FIND-25.

**César Gutierrez · 07/Dec/26 9:48 AM**

Integrado en main: formulario de reportes con adaptador ficticio. PR [https://github.com/GutierrezCesar/findit/pull/4](https://github.com/GutierrezCesar/findit/pull/4) · Commit de merge 5799dd2.

**César Gutierrez · 07/Dec/26 6:11 PM**

Avance con datos ficticios en la rama de César, commit 7bc10a5. PR #15 con pasos y cuatro capturas:

GutierrezCesar/findit/pull/15
[github.com](http://github.com)
Turn your URLs into rich, interactive previews.
Learn more about Smart Links.
, (opens new window)
Connect to Github

En Chromium a 1366 × 768 y 390 × 844, una mochila perdida mostró el hallazgo de Ana y una encontrada mostró la pérdida de Luis. Ambos chats abrieron con la persona correcta. Una calculadora mostró el estado sin coincidencias y el aviso siguió en Home y Mis publicaciones después de recargar la pestaña. Pasaron las 7 pruebas, lint y compilación.

La demo se abre en src/features/reportes/demo.html. Quedan para el cierre la integración con la sesión real y findit-dev, y la verificación de persistencia y visibilidad entre cuentas con FIND-36.

Actualización después de la revisión de Nilda · ef8f6d7. El flujo ya está en React. Pasaron 10 pruebas unitarias y 6 de navegador en escritorio y móvil emulado. Se verificaron chats independientes para dos sugerencias, Ana y Luis, el caso vacío entre mochila y estuche de tela y el reintento después de un fallo de almacenamiento. Las capturas nuevas y los pasos están en el PR #15. El caso de material compartido sirve como referencia para FIND-29. Quedan la sesión real y la integración con Supabase.

**César Gutierrez · 07/Dec/26 6:41 PM**

Validación de FIND-27 con dos estudiantes ficticios en Supabase local. Uno publicó un hallazgo y el otro una pérdida del mismo objeto. Cada cuenta vio el aviso de la otra en el catálogo y solo sus propios avisos en el historial. La coincidencia abrió la misma conversación al reintentar. Ambos intercambiaron mensajes y, tras iniciar una sesión nueva, se conservaron el aviso y la conversación. Prueba ejecutada por API. Para el cierre queda probar la interfaz web y móvil con la sesión integrada en findit-dev.

**César Gutierrez · 07/Dec/26 7:05 PM**

Pantallas de FIND-27 conectadas a Supabase. PR #15, commit d3cf8ef. En Supabase local, dos estudiantes ficticios entraron por separado desde Chromium de escritorio (1366 × 768) y celular emulado (390 × 844). Se probaron publicación de pérdida y hallazgo, caso sin coincidencias, chat con respuesta desde la otra cuenta, historial propio al recargar y volver a ingresar, y visibilidad de ambos avisos en Home. El formulario vacío no escribió registros y el doble envío creó un solo aviso. También se reprodujo y corrigió un envío pendiente al cambiar de estudiante; la prueba final registró cero escrituras después del cambio. Pasaron 20 pruebas unitarias, 6 pruebas de la demo, 2 pruebas de integración, lint y compilación.

PR:

[https://github.com/GutierrezCesar/findit/pull/15](https://github.com/GutierrezCesar/findit/pull/15)


Capturas del recorrido:

[https://github.com/GutierrezCesar/findit/tree/d3cf8ef/src/features/reportes/evidencia/supabase-local](https://github.com/GutierrezCesar/findit/tree/d3cf8ef/src/features/reportes/evidencia/supabase-local)

Validación pendiente para cerrar: el proyecto compartido findit-dev figura operativo, con cero migraciones y sin tablas ni vistas en el esquema public. Una vez preparado con las migraciones versionadas y dos estudiantes ficticios, corresponde repetir allí la prueba y registrar su resultado.

**César Gutierrez · 08/Dec/26 1:03 AM**

Validación final de FIND-27 en findit-dev · 8 de diciembre de 2026. Dos cuentas ficticias de estudiante probaron el sitio en Chromium de escritorio (1366 × 768) y móvil emulado (390 × 844). El primer estudiante publicó un hallazgo y vio el caso sin coincidencias. El segundo publicó la pérdida, encontró el aviso y abrió el chat. Ambos intercambiaron mensajes y verificaron el historial propio y el catálogo después de recargar. El formulario vacío no creó registros, el doble envío creó un solo aviso y el cambio de cuenta canceló una escritura pendiente. Pasaron los dos casos de integración con la base compartida, 23 pruebas unitarias, 6 de la demo y 10 de usabilidad. ESLint y compilación correctos. Se registraron las cinco migraciones. Las mejoras de teclado, reintento y coincidencias están en los commits 9cec899 y 0c344f6. La foto opcional se sigue en FIND-30.

PR listo para revisión de Nilda: [https://github.com/GutierrezCesar/findit/pull/15](https://github.com/GutierrezCesar/findit/pull/15)
Capturas de la prueba en findit-dev: [https://github.com/GutierrezCesar/findit/tree/0c344f619805f3c15e620257b413be61cb5472c0/src/features/reportes/evidencia/findit-dev](https://github.com/GutierrezCesar/findit/tree/0c344f619805f3c15e620257b413be61cb5472c0/src/features/reportes/evidencia/findit-dev)

**César Gutierrez · 08/Dec/26 11:17 AM**

Tercera revisión de Nilda atendida en el commit 2eaa382 del PR #15. Antes, un error temporal al volver a la pestaña hacía desaparecer lo escrito en el formulario o en el chat. Ahora se conserva el borrador y se puede reintentar. También comprobé que una denegación de acceso sí oculta la vista. Pasaron 46 pruebas: 24 unitarias, 14 de usabilidad, 6 de demostración y 2 de extremo a extremo con findit-dev (escritorio y móvil emulado). ESLint y compilación correctos. Se solicitó una nueva revisión a Nilda. [https://github.com/GutierrezCesar/findit/pull/15/commits/2eaa382a71d96004ef0f7056aec33bcb5c2bd0d1](https://github.com/GutierrezCesar/findit/pull/15/commits/2eaa382a71d96004ef0f7056aec33bcb5c2bd0d1)

**César Gutierrez · 08/Dec/26 11:37 AM**

Cierre de FIND-27. Nilda aprobó el commit 2eaa382 tras verificar que el formulario y el chat conservan el borrador cuando falla la recarga. El PR #15 se integró en main el 8 de diciembre de 2026. Commit de integración: 7a797d5. Las 46 pruebas y la evidencia de escritorio y móvil emulado están registradas en esta actividad. PR integrado: [https://github.com/GutierrezCesar/findit/pull/15](https://github.com/GutierrezCesar/findit/pull/15)


## Adjuntos

Sin adjuntos en la exportación.
