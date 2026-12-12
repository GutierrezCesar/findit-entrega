# FIND-39 · Ejecutar las pruebas de aceptación y volver a probar cada fallo corregido

- Responsable: Nilda
- Reportó: César Gutierrez
- Estado: Listo
- Tipo: Story

## Descripción

Entregable. Una matriz con ID del caso, requisito y tarjeta, rol, datos de preparación, pasos, esperado, obtenido, versión y evidencia. Preparar dos estudiantes y un administrador ficticios; acordar con FIND-34 la URL y el commit.

Cubrir registro y sesión, publicaciones de ambos tipos, foto válida e inválida, catálogo y filtros, historial propio y ajeno, visibilidad inmediata del aviso, coincidencias de tipo opuesto o lista vacía, chat con el autor y privacidad ante terceros. Probar reconocimiento suficiente e insuficiente, entrega con una y dos confirmaciones, cancelación y envío de un reporte de problema y revisión del incidente por el comité. Incluir, gestión de usuarios, estadísticas y PWA. Incluir móvil y escritorio según el flujo. Usar datos controlados para que otra persona pueda repetir el caso.

Cierre. Por cada fallo registrar pasos, impacto y tarjeta correctiva enlazada. Tras cada corrección repetir el caso en el commit integrado y registrar el nuevo resultado. Resolver los defectos que bloquean la demo y documentar la decisión del equipo sobre los menores. Entregar matriz revisada a FIND-34 y FIND-35.

Para entregar el cambio, aplica FIND-19. Trabaja en tu rama, enlaza el PR y adjunta las pruebas. Tras la aprobación independiente de la última versión y la resolución de observaciones, cualquier integrante con escritura puede integrar. Quien lo haga avisa en Jira y al equipo con el PR, el commit y la parte afectada.

Caso de aceptación de FIND-29 (web y PWA). En Home, buscar «mochila». Con Todos aparecen la mochila encontrada y la perdida. Con Alguien lo encontró aparece solo la encontrada; con Alguien lo perdió, solo la perdida. Excluir el termo y la mochila privada. Probar una búsqueda sin coincidencias y limpiar para recuperar el catálogo visible. Registrar el resultado con la URL y el commit probados.Entregable. Una matriz con ID del caso, requisito y tarjeta, rol, datos de preparación, pasos, esperado, obtenido, versión y evidencia. Preparar dos estudiantes y un administrador ficticios; acordar con FIND-34 la URL y el commit.

Cubrir registro y sesión, publicaciones de ambos tipos, foto válida e inválida, catálogo y filtros, historial propio y ajeno, visibilidad inmediata del aviso, coincidencias de tipo opuesto o lista vacía, chat con el autor y privacidad ante terceros. Probar reconocimiento suficiente e insuficiente, entrega con una y dos confirmaciones, cancelación y envío de un reporte de problema y revisión del incidente por el comité. Incluir, gestión de usuarios, estadísticas y PWA. Incluir móvil y escritorio según el flujo. Usar datos controlados para que otra persona pueda repetir el caso.

Cierre. Por cada fallo registrar pasos, impacto y tarjeta correctiva enlazada. Tras cada corrección repetir el caso en el commit integrado y registrar el nuevo resultado. Resolver los defectos que bloquean la demo y documentar la decisión del equipo sobre los menores. Entregar matriz revisada a FIND-34 y FIND-35.

Para entregar el cambio, aplica FIND-19. Trabaja en tu rama, enlaza el PR y adjunta las pruebas. Tras la aprobación independiente de la última versión y la resolución de observaciones, cualquier integrante con escritura puede integrar. Quien lo haga avisa en Jira y al equipo con el PR, el commit y la parte afectada.

Caso de aceptación de FIND-29 (web y PWA). En Home, buscar «mochila». Con Todos aparecen la mochila encontrada y la perdida. Con Alguien lo encontró aparece solo la encontrada; con Alguien lo perdió, solo la perdida. Excluir el termo y la mochila privada. Probar una búsqueda sin coincidencias y limpiar para recuperar el catálogo visible. Registrar el resultado con la URL y el commit probados.

Caso de aceptación de FIND-29 en web y PWA. Buscar «mochila» desde Home con Todos, Alguien lo encontró y Alguien lo perdió. Deben aparecer ambas mochilas visibles, solo la encontrada y solo la perdida, respectivamente. Excluir el termo y la mochila privada. Verificar búsqueda vacía de resultados y limpieza del filtro.

## Comentarios

**Víctor Llallico · 10/Dec/26 9:15 PM**

Para correr los tests:                                   node --test --test-reporter=spec

Se verifican que pasan los 71 tests,se verifican aparte con npm run test:find25, npm run test:find26, npm run test:find27 o npm run test:find27:integracion (requieren Playwright/navegadores).

**Víctor Llallico · 11/Dec/26 4:21 PM**

Se ejecutan las pruebas  y se tienen las evidencias y todo positivo con 2 cuentas de estudiantes:

1.[[correo omitido]|mailto:[correo omitido]] - ********

[[correo omitido]|mailto:[correo omitido]] -********

CA-10 (RF-10 Doble confirmación entrega) - Prueba en Vercel
URL: [https://project-u01er.vercel.app/](https://project-u01er.vercel.app/)
Versión/PR: incluye PR #27 (según indicación del equipo) / commit desplegado: [COMPLETAR]
Fecha/hora: [COMPLETAR]
Ejecutor: [COMPLETAR]
Cuentas: Estudiante A [anonimizado], Estudiante B [anonimizado], Estudiante C [anonimizado]
Datos: [aviso/chat usado, ficticio]

Resultado por paso:

# Sin acuerdo (no confirmar): [OK/FALLO + detalle]
# A confirma "Entregado" -> queda pendiente: [OK/FALLO + detalle]
# B confirma "Recibido" -> queda Recuperado (orden probado: [A->B / B->A]): [OK/FALLO + detalle]
# Recargar conserva estado: [OK/FALLO + detalle]
# Repetir confirmación no duplica: [OK/FALLO + detalle]
# Tercero (C) no puede confirmar: [OK/FALLO + detalle]

Obtenido (resumen): [COMPLETAR]
Estado: [APROBADO / FALLÓ / BLOQUEADO]
Evidencia: [adjuntar C1-C6]
Incidencias/enlaces: [si hubo fallo, enlazar tarjeta correctiva]

!image-20261211-211918.png|width=265,alt="image-20261211-211918.png"!

!image-20261211-211933.png|width=265,alt="image-20261211-211933.png"!

**César Gutierrez · 11/Dec/26 6:47 PM**

Validación parcial de FIND-39. SHA de main probado: 5a2ff5a7bc1b346273e7d85a74111675194f9745. Supabase local con Docker, proyecto descartable y datos ficticios. Las dos ejecuciones de psql finalizaron con código 0 y ROLLBACK.

CA-11: el contador de incidentes permaneció igual antes y después de publicar una pérdida.
CA-12, base de datos: el incidente quedó resuelto y la fila completa del aviso fue idéntica antes y después. Falta la comprobación de Volver a consultar en navegador.
CA-14: la publicación de diciembre de 2041 sumó una pérdida y cero recuperaciones. Enero de 2042 sumó cero publicaciones y una recuperación del mismo aviso.
CA-05/06/07, base de datos: el propietario pudo consultar el detalle restringido, la otra cuenta vio el detalle visible, y no obtuvo el detalle restringido, el aviso en el catálogo ni filas del historial ajeno. Falta cerrar la cobertura de interfaz, fotos e historial vacío.

Quedan por verificar CA-01, CA-04, CA-08, CA-09 y el estado combinado STUDENT/ACTIVE de CA-17. Para las denegaciones ya acreditadas, se conserva la evidencia de FIND-37 y del PR #27.
[https://nildajob01.atlassian.net/browse/FIND-37](https://nildajob01.atlassian.net/browse/FIND-37)
[https://github.com/GutierrezCesar/findit/pull/27](https://github.com/GutierrezCesar/findit/pull/27)

**César Gutierrez · 11/Dec/26 6:52 PM**

Controles locales de FIND-39 completados. SHA exacto de main: 5a2ff5a7bc1b346273e7d85a74111675194f9745. Entorno: Supabase local con Docker, datos y cuentas ficticios, Vite y Chromium. Evidencia adjunta: FIND-39-evidencia-5a2ff5a.zip, con informe por caso, registros y ocho capturas.

CA-01: Auth rechazó el acceso antes de confirmar el correo. El correo no autorizado y el código duplicado se rechazaron sin crear usuarios; ambos mostraron error en la interfaz. CA-04/05/06/07: propietario vio la foto privada, la otra cuenta no abrió el detalle, la búsqueda excluyó el aviso restringido y la cuenta nueva mostró historial vacío. Para la denegación directa de Storage se reutiliza la evidencia del PR #27. CA-08: el hallazgo visible coincidió y el restringido quedó fuera. CA-09: dos conversaciones separadas, una con un detalle identificable y otra sin ese detalle. El tercero y el comité no pudieron leer el chat sin un reporte. Se conserva la evidencia de FIND-31 sobre el contexto seleccionado.

CA-11: publicar no creó incidentes. CA-12: resolver no alteró el aviso. Al perder la respuesta de resolución y fallar la primera lectura, Volver a consultar recuperó el resultado sin una segunda escritura. CA-14: pérdida y recuperación se contabilizaron en meses distintos. CA-17: tras la elevación denegada, el solicitante conservó STUDENT/ACTIVE. El destinatario ACTIVE después de la suspensión denegada está documentado en FIND-37.

Las cuatro pruebas nuevas de navegador pasaron. CA-10 en Vercel y la consolidación de la matriz se gestionan por separado.
[https://nildajob01.atlassian.net/browse/FIND-37](https://nildajob01.atlassian.net/browse/FIND-37)
[https://nildajob01.atlassian.net/browse/FIND-31](https://nildajob01.atlassian.net/browse/FIND-31)
[https://github.com/GutierrezCesar/findit/pull/27](https://github.com/GutierrezCesar/findit/pull/27)

**César Gutierrez · 11/Dec/26 7:28 PM**

CA-10 aprobado en el Preview de Vercel conectado a findit-dev. SHA desplegado: 963139dbd48ac63aadddeef048b433fb2775b6ee (incluye PR #27). Aviso de prueba: Paraguas amarillo. Dos cuentas estudiantiles activas en sesiones separadas. Primero, Marcar recibido dejó el estado «Recepción confirmada. Falta confirmar la entrega». Luego, la otra cuenta pulsó Marcar entregado y apareció «Recuperado». Tras recargar ambas sesiones, las dos mostraron «Recuperado. Ambas personas confirmaron la devolución». Preview: [https://findit-aazmr578b-cesars-projects-43ccbda0.vercel.app/](https://findit-aazmr578b-cesars-projects-43ccbda0.vercel.app/)

!clipboard-20261212-002756.png|width=327,alt="clipboard-20261212-002756.png"!

!clipboard-20261212-002812.png|width=327,alt="clipboard-20261212-002812.png"!

**Elissa · 12/Dec/26 3:37 AM**

*Caso:* CA-01 — Registro
*Responsable:* Elissa
*Fecha:* 12/12/2026
*URL:* [https://project-u01er.vercel.app/](https://project-u01er.vercel.app/)
*SHA:* a55433504070c8378c89bc8a9702074bcba40d77
*Entorno:* findit-dev

*Comprobaciones realizadas:*

* Se verificó la validación de campos obligatorios.
* Se comprobó que un código de estudiante de 5 dígitos fuera rechazado.
* Se comprobó que un código de 9 dígitos fuera aceptado.
* Se completó el registro de usuario.
* Se recibió el correo de confirmación y se confirmó la cuenta.
* Se verificó que el usuario apareciera creado en Supabase Authentication.
* Se comprobó el inicio de sesión después de confirmar el correo.

*Resultado esperado:*

El sistema debe permitir registrar una cuenta con datos válidos, validar los campos obligatorios y el formato del código de estudiante, enviar un correo de confirmación y permitir iniciar sesión después de confirmar la cuenta.

*Resultado obtenido:*

El registro se completó correctamente. Se recibió el correo de confirmación, se confirmó la cuenta, el usuario apareció creado en Supabase Authentication y se pudo iniciar sesión.

*Estado:* APROBADO

*Evidencias:*

* Captura del formulario de registro.
* Captura de validación de campos obligatorios.
* Captura del rechazo del código incorrecto.
* Evidencia de recepción y confirmación del correo.
* Captura del usuario en Supabase Authentication.
* Captura del inicio de sesión exitoso.
!CA-01_02_codigo-estudiante-invalido.png|width=450,alt="CA-01_02_codigo-estudiante-invalido.png"!

* !image-20261212-083308.png|width=450,alt="image-20261212-083308.png"!

!image-20261212-083603.png|width=474,alt="image-20261212-083603.png"!

!image-20261212-083650.png|width=474,alt="image-20261212-083650.png"!



!image-20261212-083734.png|width=474,alt="image-20261212-083734.png"!



!image-20261212-083920.png|width=429,alt="image-20261212-083920.png"!



*Observaciones:*

Prueba completada satisfactoriamente en el entorno desplegado en Vercel.

**Elissa · 12/Dec/26 3:50 AM**

*Caso:* CA-02 — Inicio y cierre de sesión
*Responsable:* Elissa
*Fecha:* 12/12/2026
*URL:* [https://project-u01er.vercel.app/](https://project-u01er.vercel.app/)
*SHA:* a55433504070c8378c89bc8a9702074bcba40d77
*Entorno:* findit-dev

*Comprobaciones realizadas:*

* Se inició sesión correctamente con una cuenta confirmada.
* Se verificó el acceso al catálogo después del inicio de sesión.
* Se pulsó la opción «Salir» para cerrar la sesión.
* Se comprobó que la aplicación regresara a la pantalla de inicio de sesión.
* Se utilizó el botón Atrás del navegador y se verificó que no permitiera regresar al catálogo.
* Se intentó acceder nuevamente mediante la URL de la aplicación y actualizar con F5 sin iniciar sesión.

*Resultado esperado:*

El sistema debe permitir iniciar sesión con credenciales válidas y cerrar la sesión correctamente. Después del cierre, las vistas protegidas no deben estar disponibles sin autenticación.

*Resultado obtenido:*

El inicio de sesión fue exitoso. Al cerrar sesión, la aplicación regresó al login. La navegación hacia atrás y el acceso directo a la URL mantuvieron la pantalla de inicio de sesión.

*Estado:* APROBADO

*Evidencias:*

* Captura de la aplicación con sesión iniciada.
* Captura de la pantalla de login después de pulsar «Salir».
* Evidencia de navegación hacia atrás sin recuperar el catálogo.
* Evidencia de acceso directo a la URL manteniendo el login.

*Observaciones:*

No se observaron problemas durante las comprobaciones realizadas.

!image-20261212-084739.png|width=474,alt="image-20261212-084739.png"!

!image-20261212-084805.png|width=474,alt="image-20261212-084805.png"!

!image-20261212-084916.png|width=474,alt="image-20261212-084916.png"!

!image-20261212-085026.png|width=474,alt="image-20261212-085026.png"!

**Elissa · 12/Dec/26 4:04 AM**

*Caso:* CA-05 — Catálogo y detalle
*Responsable:* Elissa
*Fecha:* 12/12/2026
*URL:* [https://project-u01er.vercel.app/](https://project-u01er.vercel.app/)
*SHA:* a55433504070c8378c89bc8a9702074bcba40d77
*Entorno:* findit-dev

*Comprobaciones realizadas:*

* Se verificó la carga del catálogo de objetos.
* Se comprobó la visualización de publicaciones de objetos perdidos y encontrados.
* Se verificó la información mostrada en las tarjetas: título, descripción, fecha, publicador y estado.
* Se comprobó la visualización de publicaciones con fotografía y sin fotografía.
* Se abrió el detalle de una publicación de objeto encontrado.
* Se abrió el detalle de una publicación de objeto perdido.
* Se verificó la información de ambas publicaciones.
* Se comprobó el regreso al catálogo mediante «Volver a Home».

*Resultado esperado:*

El sistema debe mostrar el catálogo de publicaciones y permitir consultar el detalle de cada objeto, mostrando su información correspondiente.

*Resultado obtenido:*

El catálogo cargó correctamente y permitió visualizar las publicaciones. Los detalles de objetos perdidos y encontrados mostraron la información correspondiente. La navegación de regreso al catálogo funcionó correctamente.

*Estado:* APROBADO

*Evidencias:*

* Captura del catálogo con las publicaciones.
* Captura del detalle de «Prueba reintento foto FIND-39».
* Captura del detalle de «Estuche violeta FIND39» como objeto encontrado.
* Captura del detalle de «Estuche violeta FIND39» como objeto perdido.
* Captura del regreso al catálogo.

*Observaciones:*

Las fotografías son recursos utilizados para las pruebas y pueden estar ausentes en algunas publicaciones. La ausencia de fotografía no se consideró un error.

!image-20261212-090149.png|width=474,alt="image-20261212-090149.png"!

!image-20261212-090226.png|width=474,alt="image-20261212-090226.png"!

!image-20261212-090351.png|width=474,alt="image-20261212-090351.png"!

**Elissa · 12/Dec/26 4:11 AM**

*Caso:* CA-06 — Búsqueda
*Responsable:* Elissa
*Fecha:* 12/12/2026
*URL:* [https://project-u01er.vercel.app/](https://project-u01er.vercel.app/)
*SHA:* a55433504070c8378c89bc8a9702074bcba40d77
*Entorno:* findit-dev

*Comprobaciones realizadas:*

* Se realizó una búsqueda por nombre utilizando «Estuche violeta FIND39».
* Se verificó que el sistema mostrara el resultado correspondiente.
* Se realizó una búsqueda sin coincidencias utilizando «Laptop inexistente 999».
* Se comprobó el mensaje «No encontramos objetos».
* Se utilizó la opción «Limpiar filtros» y se verificó la restauración del catálogo.
* Se realizó una búsqueda utilizando «moc» con el filtro «Alguien lo encontró».
* Se verificó que apareciera la publicación «Mochila azul FIND-39».
* Se realizó la misma búsqueda con el filtro «Alguien lo perdió».
* Se verificó que apareciera la publicación «Mochila azul FIND-37».

*Resultado esperado:*

El sistema debe permitir buscar objetos por nombre, filtrar las publicaciones según su tipo, mostrar resultados coincidentes, informar cuando no existan coincidencias y permitir limpiar los filtros.

*Resultado obtenido:*

Las búsquedas por nombre y las búsquedas sin coincidencias funcionaron correctamente. La opción «Limpiar filtros» restauró el catálogo. Los filtros «Alguien lo encontró» y «Alguien lo perdió» mostraron publicaciones correspondientes a cada categoría.

*Estado:* APROBADO

*Evidencias:*

* Captura de búsqueda por nombre «Estuche violeta FIND39».
* Captura de búsqueda sin coincidencias «Laptop inexistente 999».
* Captura del catálogo después de limpiar filtros.
* Captura de búsqueda «moc» con filtro «Alguien lo encontró».
* Captura de búsqueda «moc» con filtro «Alguien lo perdió».

*Observaciones:*

No se observaron problemas durante las comprobaciones realizadas. Los resultados obtenidos correspondieron a los criterios de búsqueda y filtros seleccionados.

!image-20261212-091009.png|width=474,alt="image-20261212-091009.png"!

!image-20261212-091030.png|width=474,alt="image-20261212-091030.png"!

!image-20261212-091044.png|width=474,alt="image-20261212-091044.png"!

!image-20261212-091059.png|width=474,alt="image-20261212-091059.png"!

!image-20261212-091118.png|width=474,alt="image-20261212-091118.png"!

**Nilda · 12/Dec/26 4:33 AM**

*Actualización de pruebas de aceptación — 12/12/2026*

Se completaron los recorridos manuales correspondientes a 11 de los 19 casos de aceptación del MVP.

*Casos originalmente asignados a Nilda:*

* CA-13: Administración de usuarios.
* CA-14: Estadísticas.
* CA-16: Estados de interfaz.
* CA-17: Seguridad y privacidad.

*Casos originalmente asignados a Víctor:*

* CA-03: Publicaciones.
* CA-04: Fotografías.
* CA-08: Coincidencias.
* CA-09: Chat privado.
* CA-10: Doble confirmación.
* CA-11: Reporte de incidentes.
* CA-12: Gestión de incidentes.

*Entorno de validación:*

* URL: [https://project-u01er.vercel.app/](https://project-u01er.vercel.app/)
* Backend: {{findit-dev}}.
* SHA desplegado: {{a55433504070c8378c89bc8a9702074bcba40d77}}.

*Documentación y evidencias:*

* Rama: {{feat/FIND-39-matriz-pruebas}}.
* Commit de los cuatro casos iniciales: {{b417cd2}}.
* Commit de los siete casos adicionales: {{846d932}}.
* Matriz actualizada:

[https://github.com/GutierrezCesar/findit/blob/feat/FIND-39-matriz-pruebas/docs/find-39-matriz-pruebas.md](https://github.com/GutierrezCesar/findit/blob/feat/FIND-39-matriz-pruebas/docs/find-39-matriz-pruebas.md)

Se conservaron las evidencias históricas, las observaciones de interfaz y los controles pendientes, diferenciándolos de las comprobaciones realizadas sobre la versión desplegada.

*Pendientes para el cierre:*

* Consolidar los resultados de Elissa.
* Evaluar la cobertura de los controles técnicos pendientes.
* Completar el recorrido integral CA-18 con el equipo.
* Presentar el PR para revisión y aceptación definitiva.

Los recorridos manuales están documentados y publicados. La aceptación definitiva permanece pendiente de consolidación y revisión del equipo.

**Elissa · 12/Dec/26 5:19 AM**

*Caso:* CA-15 — Instalación PWA
*Responsable:* Elissa
*Fecha:* 12/12/2026
*URL:* [https://project-u01er.vercel.app/](https://project-u01er.vercel.app/)
*SHA:* a55433504070c8378c89bc8a9702074bcba40d77
*Entorno:* findit-dev

*Comprobaciones realizadas:*

* Se ingresó a FindIt desde Google Chrome en un dispositivo Android (Samsung).
* Se verificó que la aplicación carga correctamente y permite acceder con la cuenta {{usuario_prueba}}.
* Se abrió el menú de Chrome y se comprobó la opción de instalación.
* Chrome mostró el mensaje: «No se puede instalar esta app».
* Se verificó que únicamente está disponible la opción «Crear acceso directo», indicando que los accesos directos se abren en Chrome.

*Resultado esperado:*

FindIt debe poder instalarse como aplicación PWA en un dispositivo Android, agregarse a la pantalla principal y abrirse de manera independiente del navegador, utilizando el modo de visualización {{standalone}}.

*Resultado obtenido:*

La aplicación carga correctamente desde Chrome, pero no permite instalarse como PWA. Chrome muestra el mensaje «No se puede instalar esta app» y únicamente permite crear un acceso directo que abre la aplicación dentro del navegador.

*Estado:* FALLIDO

*Evidencias:*

* Evidencia 1: Captura de FindIt en la pantalla principal de Android (icono con indicador de Chrome).
* Evidencia 2: Captura de FindIt abierto desde Chrome, con la sesión {{usuario_prueba}} iniciada.
* Evidencia 3: Captura del menú «Instalar y crear acceso directo», donde Chrome muestra «No se puede instalar esta app».
* Versión evaluada: SHA {{a55433504070c8378c89bc8a9702074bcba40d77}}.

*Observaciones:*

Se identifica un inconveniente en la instalación de FindIt como PWA en Android. Aunque la aplicación web carga correctamente, Chrome no reconoce la versión desplegada como instalable.

Se requiere revisar la configuración del manifiesto PWA, los iconos, el registro del Service Worker y los requisitos de instalación del navegador.

Una vez implementadas las correcciones, se deberá repetir la prueba en Android y adjuntar nuevas evidencias para validar el cumplimiento del caso.

!image-20261212-101751.png|width=474,alt="image-20261212-101751.png"!

!image-20261212-101812.png|width=474,alt="image-20261212-101812.png"!

!image-20261212-101830.png|width=474,alt="image-20261212-101830.png"!

!image-20261212-101844.png|width=474,alt="image-20261212-101844.png"!

**Elissa · 12/Dec/26 5:36 AM**

*Caso:* CA-19 — Búsqueda en PWA
*Responsable:* Elissa
*Fecha:* 12/12/2026
*URL:* [https://project-u01er.vercel.app/](https://project-u01er.vercel.app/)
*SHA:* a55433504070c8378c89bc8a9702074bcba40d77
*Entorno:* findit-dev

*Comprobaciones realizadas:*

* Se verificó la búsqueda por nombre utilizando «Tomatodo». El sistema devolvió 1 resultado correspondiente al objeto buscado.
* Se verificó el filtro «Alguien lo perdió», obteniendo 11 resultados, y el filtro «Alguien lo encontró», obteniendo 9 resultados.
* Se comprobó la opción «Limpiar filtros», recuperando los 20 resultados generales.
* Se realizó una búsqueda sin coincidencias utilizando «Xyz99», obteniendo 0 resultados y visualizando el mensaje «No encontramos objetos».

*Resultado esperado:*

La búsqueda debe permitir localizar publicaciones por nombre y filtrar objetos según su tipo (perdidos o encontrados). Cuando no existan coincidencias, debe mostrarse un mensaje informativo y permitir limpiar los filtros para recuperar las publicaciones disponibles.

*Resultado obtenido:*

Las funcionalidades de búsqueda por nombre, filtrado por tipo y limpieza de filtros respondieron correctamente. El sistema devolvió los resultados correspondientes a cada filtro y mostró un mensaje informativo cuando la búsqueda no encontró coincidencias.

*Estado:* PARCIAL

*Evidencias:*

* Evidencia 1: Búsqueda por nombre «Tomatodo», con 1 resultado.
* Evidencia 2: Desplegable con las opciones «Todos», «Alguien lo encontró» y «Alguien lo perdió».
* Evidencia 3: Filtro «Alguien lo perdió», con 11 resultados.
* Evidencia 4: Filtro «Alguien lo encontró», con 9 resultados.
* Evidencia 5: Búsqueda sin coincidencias «Xyz99», con 0 resultados y mensaje «No encontramos objetos».
* Evidencia 6: Limpieza de filtros, con recuperación de los 20 resultados.
* Versión evaluada: SHA {{a55433504070c8378c89bc8a9702074bcba40d77}}.

*Observaciones:*

Las pruebas funcionales de búsqueda se completaron satisfactoriamente desde un dispositivo Android utilizando Google Chrome en la versión web responsive de FindIt.

Sin embargo, no fue posible instalar FindIt como PWA en el dispositivo, por lo que queda pendiente validar estas funcionalidades desde una PWA instalada. Esta limitación está relacionada con el caso CA-15.

!image-20261212-103245.png|width=474,alt="image-20261212-103245.png"!

!image-20261212-103303.png|width=474,alt="image-20261212-103303.png"!

!image-20261212-103320.png|width=474,alt="image-20261212-103320.png"!

!image-20261212-103359.png|width=474,alt="image-20261212-103359.png"!

!image-20261212-103507.png|width=474,alt="image-20261212-103507.png"!

!image-20261212-103603.png|width=474,alt="image-20261212-103603.png"!

**Elissa · 12/Dec/26 5:47 AM**

*Caso:* CA-07 — Aislamiento de cuentas y publicaciones
*Responsable:* Elissa
*Fecha:* 12/12/2026
*URL:* [https://project-u01er.vercel.app/](https://project-u01er.vercel.app/)
*SHA:* a55433504070c8378c89bc8a9702074bcba40d77
*Entorno:* findit-dev

*Comprobaciones realizadas:*

* Se verificó en Supabase Authentication que las dos cuentas de prueba estuvieran registradas.
* Se inició sesión con dos cuentas diferentes en sesiones separadas y se compararon sus publicaciones en «Mis publicaciones».
* Se comprobó que cada cuenta mostrara únicamente sus propias publicaciones.
* Se revisó {{servidor.mjs}} y se confirmó que el historial filtra por {{user_id}}.
* Se revisó la política RLS {{own_reports_read}} y la función RPC {{findit_report_detail}} en las migraciones del repositorio.
* Se verificó que el cliente Supabase utiliza una clave publicable.

*Resultado esperado:*

Cada estudiante debe visualizar únicamente sus propias publicaciones en «Mis publicaciones», sin acceder a los reportes privados de otras cuentas. Los reportes públicos autorizados pueden aparecer en el catálogo.

*Resultado obtenido:*

La cuenta «Estudiante de prueba FIND-29» mostró las publicaciones «Cartuchera» y «Tomatodo». La cuenta «usuario_prueba» mostró «Lapicero» y «Agenda personal». No se observó información cruzada entre ambas sesiones.

La revisión del código y las migraciones confirma el filtro por usuario y las condiciones de acceso a reportes propios y públicos.

*Estado:* APROBADO

*Evidencias:*

* Captura de Supabase Authentication con las dos cuentas registradas.
* Captura de «Mis publicaciones» de la cuenta «Estudiante de prueba FIND-29».
* Captura de «Mis publicaciones» de la cuenta «usuario_prueba».
* Revisión del código {{src/features/reportes/servidor.mjs}}.
* Revisión de la migración {{20261207000300_find_23_access.sql}}.
* Revisión de la migración {{20261210000100_find28_catalog_detail.sql}}.

*Observaciones:*

La comprobación visual del aislamiento entre cuentas fue satisfactoria. La revisión técnica se realizó sobre el código y las migraciones del repositorio. No se verificó directamente que las migraciones estén aplicadas en el proyecto Supabase desplegado.

!image-20261212-104331.png|width=970,alt="image-20261212-104331.png"!

!image-20261212-104453.png|width=1054,alt="image-20261212-104453.png"!

!image-20261212-104716.png|width=923,alt="image-20261212-104716.png"!

**César Gutierrez · 12/Dec/26 7:49 AM**

Seguimiento CA-15 y CA-19. Preview verificado: [https://findit-c7v78mfwf-cesars-projects-43ccbda0.vercel.app/](https://findit-c7v78mfwf-cesars-projects-43ccbda0.vercel.app/) . SHA f9c780513d8492be9cc1aa387157b94b05ce710e. La página enlaza el manifiesto con modo standalone e íconos de 192 y 512 píxeles. Pendiente repetir instalación en Android y búsqueda desde la PWA instalada.

**César Gutierrez · 12/Dec/26 8:04 AM**

CA-15 fallido en el Preview f9c7805 con Chrome 91.0.4472.114 en Android. El ícono creado abre FindIt con la barra de direcciones visible. Se adjuntaron las capturas del ícono y de la apertura. CA-19 sigue parcial hasta comprobar la búsqueda dentro de la PWA instalada.

**César Gutierrez · 12/Dec/26 8:13 AM**

Reprueba del commit 8a8abb7 en Chrome 91 del emulador Android. Chrome ofreció «Instalar aplicación» e inició la instalación. Al comprobar el dispositivo solo seguía disponible el acceso directo anterior. Quedan pendientes la apertura independiente (CA-15) y la búsqueda desde la app instalada (CA-19). Corrección lista para revisión en [https://github.com/GutierrezCesar/findit/pull/33](https://github.com/GutierrezCesar/findit/pull/33) . Matriz de aceptación en borrador en [https://github.com/GutierrezCesar/findit/pull/34](https://github.com/GutierrezCesar/findit/pull/34) .

**César Gutierrez · 12/Dec/26 8:19 AM**

Registro CA-18 incorporado a la matriz (commit f369b1a): [https://github.com/GutierrezCesar/findit/pull/34](https://github.com/GutierrezCesar/findit/pull/34) . Resultado parcial sobre producción a554335: publicación, coincidencias, búsqueda, historial, chat, devolución, atención del incidente sin captura e indicadores cuentan con evidencia individual. Pendientes en el recorrido integral: aviso asociado a la devolución, revisión de captura, suspensión y recorrido web/PWA en la misma versión. Al verificar Android 11 solo se encontró el acceso directo del Preview anterior. CA-15 sigue sin apertura independiente y CA-19 sin ejecución desde la PWA instalada.

**César Gutierrez · 12/Dec/26 8:40 AM**

Prueba en el Preview fijo 8a8abb7932d1845c77019437fe53f609fb3b0cad con enlace compartido de Vercel. En Android 11, Chrome abrió la portada de FindIt y ofreció instalar la aplicación. Tras confirmar, Android registró la notificación de instalación, pero la consulta de paquetes no mostró una WebAPK de FindIt. CA-15 queda sin apertura independiente comprobada. CA-19 queda pendiente desde la aplicación instalada y CA-18 conserva el resultado parcial registrado en la matriz.

**César Gutierrez · 12/Dec/26 9:11 AM**

CA-15 aprobado en Android 11, Preview 8a8abb7932d1845c77019437fe53f609fb3b0cad, findit-dev. Cerré la pestaña, abrí el ícono y comprobé WebappActivity, Home, catálogo y detalle de Tomatodo. También ingresé en escritorio. CA-19: en la PWA, mochila mostró 2 avisos, 1 encontrada y 1 perdida según filtro. La búsqueda vacía de resultados mostró cero y Limpiar filtros restauró los 20 avisos. Pendiente acreditar las exclusiones con el termo y la mochila privada identificados. CA-18: el chat del estuche corresponde al hallazgo recuperado y ambas confirmaciones persisten. Capturas y registro en el adjunto FIND-39-Android-8a8abb7.zip.

**César Gutierrez · 12/Dec/26 9:18 AM**

Validación en Android 11 y escritorio del Preview 8a8abb7932d1845c77019437fe53f609fb3b0cad conectado a findit-dev. CA-15 aprobado: tras instalar, cerrar la pestaña y abrir desde el ícono, la PWA abrió en modo independiente y permitió consultar Home, catálogo y detalle. CA-19 parcial: «mochila» devolvió dos resultados con Todos y uno por tipo. La búsqueda sin coincidencias quedó vacía y Limpiar filtros recuperó 20 avisos. En el emulador se ajustó la densidad para operar los filtros. La consulta de solo lectura encontró dos mochilas públicas y un termo azul recuperado. Faltan el termo gris visible y la mochila restringida para verificar las exclusiones en esta versión. CA-18 parcial: queda el recorrido integral con dos estudiantes y comité en este mismo Preview, incluida la suspensión de un remitente de prueba. Capturas y resultados en el adjunto FIND-39-Android-8a8abb7.zip.

**César Gutierrez · 12/Dec/26 9:22 AM**

CA-18 · Comprobación adicional en escritorio, Preview 8a8abb7932d1845c77019437fe53f609fb3b0cad. Desde Chats, con el estudiante de prueba FIND-33, abrí las dos conversaciones del estuche violeta. La conversación 6c7c0700-66b6-43f3-97cb-98bd8f300994 mostró «Sin confirmaciones». La conversación 4aa58538-e2a2-4219-b3b6-be1028c0a7f8 mostró el intercambio de reconocimiento y «Recuperado. Ambas personas confirmaron la devolución». Recargué esa conversación y se conservó el mismo estado. Esta verificación acredita la lectura y persistencia de la devolución anterior en el Preview actual. Sigue pendiente ejecutar el recorrido completo en esta versión con los dos estudiantes y el comité.


## Adjuntos

- CA-01_02_codigo-estudiante-invalido.png · Autor sin identificar en el CSV · 12/Dec/26 3:37 AM
- CA-15-Android-apertura.png · Autor sin identificar en el CSV · 12/Dec/26 8:03 AM
- CA-15-Android-icono.png · Autor sin identificar en el CSV · 12/Dec/26 8:03 AM
- FIND-39-Android-8a8abb7.zip · Autor sin identificar en el CSV · 12/Dec/26 9:10 AM
- FIND-39-evidencia-5a2ff5a.zip · Autor sin identificar en el CSV · 11/Dec/26 6:52 PM
- clipboard-20261212-002756.png · Autor sin identificar en el CSV · 11/Dec/26 7:28 PM
- clipboard-20261212-002812.png · Autor sin identificar en el CSV · 11/Dec/26 7:28 PM
- image-20261211-211918.png · Autor sin identificar en el CSV · 11/Dec/26 4:21 PM
- image-20261211-211933.png · Autor sin identificar en el CSV · 11/Dec/26 4:21 PM
- image-20261212-083308.png · Autor sin identificar en el CSV · 12/Dec/26 3:37 AM
- image-20261212-083603.png · Autor sin identificar en el CSV · 12/Dec/26 3:37 AM
- image-20261212-083650.png · Autor sin identificar en el CSV · 12/Dec/26 3:37 AM
- image-20261212-083734.png · Autor sin identificar en el CSV · 12/Dec/26 3:37 AM
- image-20261212-083920.png · Autor sin identificar en el CSV · 12/Dec/26 3:39 AM
- image-20261212-084739.png · Autor sin identificar en el CSV · 12/Dec/26 3:50 AM
- image-20261212-084805.png · Autor sin identificar en el CSV · 12/Dec/26 3:50 AM
- image-20261212-084916.png · Autor sin identificar en el CSV · 12/Dec/26 3:50 AM
- image-20261212-085026.png · Autor sin identificar en el CSV · 12/Dec/26 3:50 AM
- image-20261212-090149.png · Autor sin identificar en el CSV · 12/Dec/26 4:04 AM
- image-20261212-090226.png · Autor sin identificar en el CSV · 12/Dec/26 4:04 AM
- image-20261212-090351.png · Autor sin identificar en el CSV · 12/Dec/26 4:04 AM
- image-20261212-091009.png · Autor sin identificar en el CSV · 12/Dec/26 4:11 AM
- image-20261212-091030.png · Autor sin identificar en el CSV · 12/Dec/26 4:11 AM
- image-20261212-091044.png · Autor sin identificar en el CSV · 12/Dec/26 4:11 AM
- image-20261212-091059.png · Autor sin identificar en el CSV · 12/Dec/26 4:11 AM
- image-20261212-091118.png · Autor sin identificar en el CSV · 12/Dec/26 4:11 AM
- image-20261212-101751.png · Autor sin identificar en el CSV · 12/Dec/26 5:19 AM
- image-20261212-101812.png · Autor sin identificar en el CSV · 12/Dec/26 5:19 AM
- image-20261212-101830.png · Autor sin identificar en el CSV · 12/Dec/26 5:19 AM
- image-20261212-101844.png · Autor sin identificar en el CSV · 12/Dec/26 5:19 AM
- image-20261212-103245.png · Autor sin identificar en el CSV · 12/Dec/26 5:36 AM
- image-20261212-103303.png · Autor sin identificar en el CSV · 12/Dec/26 5:36 AM
- image-20261212-103320.png · Autor sin identificar en el CSV · 12/Dec/26 5:36 AM
- image-20261212-103359.png · Autor sin identificar en el CSV · 12/Dec/26 5:36 AM
- image-20261212-103507.png · Autor sin identificar en el CSV · 12/Dec/26 5:36 AM
- image-20261212-103603.png · Autor sin identificar en el CSV · 12/Dec/26 5:36 AM
- image-20261212-104331.png · Autor sin identificar en el CSV · 12/Dec/26 5:47 AM
- image-20261212-104453.png · Autor sin identificar en el CSV · 12/Dec/26 5:47 AM
- image-20261212-104716.png · Autor sin identificar en el CSV · 12/Dec/26 5:47 AM
