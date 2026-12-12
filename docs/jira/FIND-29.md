# FIND-29 · Buscar objetos desde Home por nombre y tipo de publicación

- Responsable: Elissa
- Reportó: César Gutierrez
- Estado: Listo
- Tipo: Task

## Descripción

Entregable. Búsqueda por nombre y filtros de categoría y ubicación sobre el catálogo autorizado de FIND-28. Usar los campos y el conjunto ficticio acordados en FIND-21 para conocer de antemano qué registros debe devolver cada caso.

Implementar coincidencia por texto, combinación de criterios y acción de limpiar. Mantener los criterios visibles e indicar cuando no hay coincidencias. Probar filtros solos, juntos, búsqueda sin resultados y limpieza. Reutilizar la búsqueda al publicar: una pérdida sugiere hallazgos y un hallazgo sugiere pérdidas de otras personas. Usar nombre, categoría y ubicación para probar un resultado parecido y otro que debe quedar fuera. Comprobar el acceso al chat del autor desde cada sugerencia. Agregar un reporte privado con un nombre coincidente para probar la visibilidad.

Cierre. Los resultados coinciden con la lista esperada en findit-dev, el registro privado queda fuera y al limpiar se recupera el listado autorizado. Adjuntar PR, consultas de ejemplo y una captura o vista previa del estado sin coincidencias.

Para entregar el cambio, aplica FIND-19. Trabaja en tu rama, enlaza el PR y adjunta las pruebas. Tras la aprobación independiente de la última versión y la resolución de observaciones, cualquier integrante con escritura puede integrar. Quien lo haga avisa en Jira y al equipo con el PR, el commit y la parte afectada.Entregable. Desde Home, mostrar todas las publicaciones visibles de FIND-28. Buscar por nombre y combinar la búsqueda con el desplegable Todos, Alguien lo encontró o Alguien lo perdió. El lugar se escribe en la descripción del aviso. Mantener los criterios visibles y permitir limpiarlos.

Prueba en findit-dev con datos de FIND-21: preparar una mochila encontrada, una mochila perdida, un termo encontrado y una mochila privada. Al buscar «mochila» con Todos aparecen las dos mochilas visibles. Con «Alguien lo encontró» aparece solo la encontrada; con «Alguien lo perdió», solo la perdida. Una búsqueda sin coincidencias muestra un mensaje. Limpiar devuelve el catálogo visible completo.

Al publicar desde FIND-27, sugerir avisos similares de otras personas y de tipo opuesto. Abrir el chat con el autor desde cada sugerencia (FIND-32).

Cierre. Adjuntar PR, resultados esperados y obtenidos y evidencia del caso sin coincidencias. Repetir el mismo caso en FIND-39 sobre la versión publicada.

Para entregar el cambio, aplica FIND-19. Trabaja en tu rama, enlaza el PR y adjunta las pruebas. Tras la aprobación independiente de la última versión y la resolución de observaciones, cualquier integrante con escritura puede integrar. Quien lo haga avisa en Jira y al equipo con el PR, el commit y la parte afectada.

## Comentarios

**Elissa · 10/Dec/26 3:06 PM**

Se completó la implementación de *FIND-29: Búsqueda por nombre y tipo de publicación*.

*Cambios realizados:*

* Se implementó la búsqueda por nombre del objeto desde Home.
* Se incorporó el filtro por tipo: Todos, Alguien lo encontró y Alguien lo perdió.
* Se conserva el filtro por categoría y la opción de limpiar la búsqueda.
* Se añadieron pruebas automatizadas para validar los filtros, los resultados y la visibilidad de publicaciones privadas.

*Validaciones:*

* Node.js: 71/71 pruebas aprobadas.
* Playwright: 28/28 pruebas aprobadas.
* Suite FIND-27: 6/6 pruebas aprobadas.
* Lint y build ejecutados correctamente.

*Pull Request:* [FIND-29: Implementar búsqueda por nombre y tipo de publicación](https://github.com/GutierrezCesar/findit/pull/new/codex/FIND-29-busqueda-nombre-tipo)

*Rama:* {{codex/FIND-29-busqueda-nombre-tipo}}
*Commit:* {{dc51245}}

Queda pendiente la revisión del PR y la validación manual en {{findit-dev}}, debido a que no se cuenta con las credenciales de prueba.

**Elissa · 10/Dec/26 3:37 PM**

[~accountid:712020:4b5ac15d-0dd2-4f1e-81d0-00c4d93e8092] estoy intentando ingresar a findit-dev con la cuenta de prueba que me compartiste, pero el formulario exige una contraseña de mínimo 8 caracteres y la que recibí tiene 6. ¿Podrías verificar la contraseña o facilitarme una cuenta de prueba con una contraseña válida? Así puedo completar las comprobaciones de FIND-29.

**Elissa · 10/Dec/26 7:10 PM**

[~accountid:712020:4b5ac15d-0dd2-4f1e-81d0-00c4d93e8092] Hola, César. Estoy realizando la prueba manual de FIND-29 ejecutando la rama del PR #25 localmente.

Al iniciar sesión, aparece el error {{PGRST202}}: no existe la función {{public.findit_current_profile()}}.

Revisé Supabase y encontré que el proyecto {{findit-dev}} tiene seleccionada la rama {{main}}, marcada como {{PRODUCTION}}. En el historial tampoco aparecen las migraciones de FIND-26 ni FIND-28.

¿Debo utilizar otra rama o entorno de Supabase para las pruebas? No he aplicado ninguna migración para evitar modificar producción.

**Elissa · 11/Dec/26 6:55 AM**

[~accountid:712020:4b5ac15d-0dd2-4f1e-81d0-00c4d93e8092]  Se completó la prueba manual en findit-dev con una cuenta de estudiante.

* Búsqueda «mochila»: verificada.
* Filtro «Todos»: aparecen las dos mochilas públicas.
* Filtros por tipo: muestran los resultados correspondientes.
* Mochila privada: no aparece en el catálogo.
* Búsqueda sin coincidencias: muestra correctamente el estado vacío.

Adjunto captura de la búsqueda sin resultados como evidencia.

!image-20261211-115122.png|width=489,alt="image-20261211-115122.png"!

!image-20261211-115334.png|width=474,alt="image-20261211-115334.png"!

**Elissa · 11/Dec/26 7:49 PM**

[~accountid:712020:4b5ac15d-0dd2-4f1e-81d0-00c4d93e8092] [~accountid:712020:dff859de-1c73-48b9-b82a-446fc980cc14] adjunto imagenes en relacion a Limpiar del filtro.



!image-20261212-004855.png|width=1069,alt="image-20261212-004855.png"!

!image-20261212-004916.png|width=1069,alt="image-20261212-004916.png"!


## Adjuntos

- image-20261211-115122.png · Autor sin identificar en el CSV · 11/Dec/26 6:55 AM
- image-20261211-115334.png · Autor sin identificar en el CSV · 11/Dec/26 6:55 AM
- image-20261212-004855.png · Autor sin identificar en el CSV · 11/Dec/26 7:49 PM
- image-20261212-004916.png · Autor sin identificar en el CSV · 11/Dec/26 7:49 PM
