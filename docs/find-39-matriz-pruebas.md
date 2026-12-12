# Matriz de aceptación de FindIt

Esta copia publica la matriz de trabajo para la evaluación. Las referencias a Jira y al repositorio de trabajo pueden requerir acceso del equipo. Las capturas internas se conservan en el registro de pruebas.

En el Preview 8a8abb7 se comprobó la instalación y reapertura de la PWA en Android (CA-15). También se comprobó la búsqueda y la limpieza de filtros (CA-19), así como la persistencia de una devolución recuperada al recargar (CA-18). La aceptación integral de estos dos últimos casos quedó pendiente en el registro consultado.

# FIND-39 - Matriz de pruebas de aceptación (MVP)

> Entregable FIND-39. Rama `feat/FIND-39-matriz-pruebas`.
>
> Usar datos ficticios o controlados y registrar evidencia por caso. Enmascarar las direcciones de correo y omitir credenciales, enlaces de recuperación, mensajes privados y otros datos personales en las evidencias.
>
> La aceptación definitiva sobre la URL y el SHA de FIND-34 sigue **PENDIENTE**. Los resultados manuales preliminares y las evidencias históricas conservan su versión y entorno.

## Datos de preparación (controlados y repetibles)

| Dato | Valor |
|---|---|
| Estudiante A | «Ana Demo», cuenta confirmada `STUDENT/ACTIVE`, código `202600101`. |
| Estudiante B | «Bruno Demo», cuenta confirmada `STUDENT/ACTIVE`, código `202600102`. Reservar su bandeja para el caso de recuperación. Ejecutar la suspensión al terminar los flujos que requieren a B activa. |
| Comité | «Comité Demo», cuenta `ADMIN/ACTIVE`. Acceso desde `#/login?role=admin`. |
| Cuentas de control | C es un estudiante activo ajeno al chat y la entrega. D es un estudiante activo sin publicaciones. |
| Alta R | Dirección personal habilitada individualmente y aún sin registrar, otra del mismo proveedor fuera de la lista y código libre `202600103`. Usar el código de A como control de duplicidad y uno de ocho dígitos como control de formato. |
| Aviso perdido de A | «Mochila azul», perdida en la biblioteca de la sede Lima Centro. |
| Aviso hallado de B | «Mochila azul», encontrada en la biblioteca de la sede Lima Centro. |
| Rasgo de reconocimiento | Llavero con una estrella rayada. Reservarlo para el chat y omitirlo de la descripción pública y de la evidencia compartida. |
| Avisos de control | «Llaves rojas» (hallazgo), «Cartuchera roja» (pérdida), «Termo gris» (hallazgo visible) y «Mochila negra» (aviso restringido con foto). |
| Archivos controlados | JPEG y PNG válidos, incluido uno de 5 MiB exactos. Preparar un JPEG o PNG de 5 MiB + 1 byte, un archivo vacío y un PDF o TXT. Usar una captura ficticia distinta para incidentes. |
| Incidentes y entregas | Usar mensajes y avisos independientes para comparar órdenes, estados y reintentos. Registrar IDs y conteos antes de cada escenario. |
| Estadísticas | Preparar en un entorno aislado dos conjuntos históricos de datos de diciembre y enero, con totales conocidos: uno al completar la primera confirmación de una entrega y otro al completar la segunda. Incluir un aviso publicado en diciembre cuya segunda confirmación esté fechada en enero. Usar fechas fijas en los datos de prueba y mantener intactos los registros compartidos y el reloj del sistema. |
| URL y commit de FIND-34 | **PENDIENTE** acordar URL HTTPS, SHA integrado y acceso de las cuentas de prueba. Aplica a los 19 casos de la versión de aceptación. |
| Navegadores y dispositivos | Móvil (emulación de 390 × 844 o dispositivo real) y escritorio (≥ 1280 px) según el flujo. Usar un móvil y navegador compatibles para instalar y abrir la PWA desde el icono. |

**Dependencias de entorno.** En la ejecución del 11/12/2026 se informó que las 16 migraciones estaban sincronizadas en `findit-dev`, incluidas las de FIND-26, FIND-28, FIND-31 y `20261210230000` de FIND-32. El PR #27 de FIND-32 está integrado en `main` en `0c9eda3`. La última columna identifica las dependencias de cada caso para la versión de aceptación. Falta acordar y probar la URL y el SHA de FIND-34.

Fuentes de criterios: [requisitos](requirements.md), [reglas de negocio](business-rules.md), [decisiones de la demo](decisions.md) y [FIND-39](https://nildajob01.atlassian.net/browse/FIND-39).

## Matriz de casos

| ID | Requisito y tarjeta | Rol | Datos de preparación | Pasos | Esperado | Obtenido | Versión (commit/URL) | Evidencia | Dependencias pendientes |
|---|---|---|---|---|---|---|---|---|---|
| CA-01 | RF-01 Registro (FIND-26/39) | Visitante / estudiante | Alta R; correo excluido del mismo proveedor; código de A | Intentar el alta con el correo excluido y, con el habilitado, probar código ausente, de formato inválido y duplicado. Registrar con `202600103`. Intentar entrar antes de confirmar el correo; confirmarlo y volver a entrar. | Los controles se rechazan con un mensaje claro. El alta válida crea un perfil `STUDENT` y el acceso se habilita después de confirmar el correo. El registro no concede rol administrativo. | PENDIENTE | PENDIENTE | PENDIENTE | FIND-26; lista de correos habilitados y bandeja de R. |
| CA-02 | RF-02 Sesión (FIND-26/39) | Estudiante A | A activa; sesión limpia para el control negativo | Iniciar sesión con credenciales válidas y recargar. Cerrar sesión y abrir directamente una ruta privada. En una ventana sin sesión, intentar entrar con contraseña inválida. | La sesión válida se restaura; la ruta privada exige iniciar sesión tras salir; las credenciales inválidas se rechazan. | PENDIENTE | PENDIENTE | PENDIENTE | FIND-26; cuenta A confirmada. |
| CA-03 | RF-03 Publicación y visibilidad inmediata (FIND-27/28/36/39) | Estudiantes A y B | Una pérdida de A y un hallazgo de B; conteo inicial de avisos | Publicar ambos tipos en móvil y escritorio con datos distintos por ejecución. Desde la otra cuenta, buscar cada aviso en Home; desde su autor, abrir Mis publicaciones. Recargar. En envíos separados, probar doble clic y un formulario sin nombre, comparando conteos. | Cada aviso válido aparece de inmediato como Publicado y persiste al recargar. El doble clic crea un solo aviso; el formulario inválido no crea ninguno. | PENDIENTE | PENDIENTE | PENDIENTE | FIND-26 y FIND-28 para las sesiones y el catálogo real. |
| CA-04 | RF-04 Foto opcional (FIND-30/23/39) | Estudiantes A y B | Archivos válidos e inválidos; aviso propio; aviso restringido con foto | Publicar con cero y una foto. Intentar adjuntar dos. Probar JPEG/PNG de 5 MiB exactos, el de 5 MiB + 1 byte, el vacío y el de formato ajeno. Interrumpir solo la subida, reintentar y comparar el ID del aviso. Con B, pedir directamente la foto restringida en Storage. | Se admiten cero o una foto y el límite exacto. Los archivos inválidos se rechazan. El aviso se publica aunque falle la subida y el reintento conserva su ID. Storage deniega a B la foto privada. | PENDIENTE | PENDIENTE | PENDIENTE | FIND-26 para el flujo autenticado; FIND-28 para verificar desde detalle; aviso restringido preparado. |
| CA-05 | RF-05 Catálogo y detalle (FIND-28/39) | Estudiantes A y B | Aviso visible de A, aviso restringido e ID inexistente | Desde B, abrir el aviso visible por lista y enlace directo en móvil y escritorio. Volver al catálogo. Probar los enlaces restringido e inexistente. Comprobar que el catálogo muestra el nombre del autor del aviso visible, según FIND-12, y revisar los campos del detalle. | El catálogo muestra los avisos visibles y el nombre del autor. El detalle muestra tipo, nombre, descripción, fecha, estado, nombre del autor y foto si existe. Ambos excluyen correo, código, carrera, historial y chat. El regreso abre el catálogo. Los enlaces restringido e inexistente no revelan datos. | PENDIENTE | PENDIENTE | PENDIENTE | FIND-26 y FIND-28. |
| CA-06 | RF-06 Búsqueda base en Home (FIND-29/28/39) | Estudiante | Dos mochilas visibles de tipo opuesto, termo gris y mochila restringida | Buscar «mochila» con Todos, Alguien lo encontró y Alguien lo perdió. Buscar «paraguas». Limpiar el texto y el filtro. | Todos muestra las dos mochilas visibles; cada filtro muestra solo la del tipo elegido. Se excluyen el termo y la mochila privada. La búsqueda sin resultados muestra el estado vacío. Limpiar restaura el catálogo visible. | PENDIENTE | PENDIENTE | PENDIENTE | FIND-26 y FIND-28; integración de FIND-29; catálogo con los cuatro avisos de control. CA-19 reutiliza este escenario. |
| CA-07 | RF-07 Historial propio y ajeno (FIND-36/23/39) | Estudiantes A, B y D | A con pérdida y hallazgo; B con un aviso distinto; D sin avisos | Abrir Mis publicaciones con A y recargar. Repetir con B y comprobar la consulta de historial con su sesión. Abrir Mis publicaciones con D. Para el enlace restringido, usar CA-05. | A ve sus avisos con tipo, fecha y estado. B obtiene solo sus avisos. D ve un estado vacío. | PENDIENTE | PENDIENTE | PENDIENTE | FIND-26; cuentas con historial diferenciado y cuenta D sin avisos. |
| CA-08 | RF-08 Coincidencias (FIND-27/29/39) | Estudiantes A y B | Escenarios independientes con un aviso opuesto y visible de otra persona ya publicado; avisos propio, restringido y no relacionado de control | Publicar una pérdida cuando ya existe un hallazgo similar. En otro escenario, publicar un hallazgo cuando ya existe una pérdida similar. Repetir sin coincidencias elegibles. Abrir el chat desde una sugerencia. | Solo se sugieren avisos visibles de otras personas, similares y del tipo opuesto. Sin coincidencias se informa el estado vacío y el aviso sigue Publicado. La sugerencia abre el chat con su autor. | PENDIENTE | PENDIENTE | PENDIENTE | FIND-26 y FIND-28 para el recorrido con datos reales; preparar las coincidencias antes de cada publicación. |
| CA-09 | RF-09 Chat privado y reconocimiento (FIND-28/32/23/39) | Estudiantes A, B y C; comité | Dos avisos y chats separados; rasgo de reconocimiento reservado | Abrir un chat desde la ficha y otro desde una coincidencia. En uno, compartir el rasgo reservado y coordinar la entrega. En el otro, repetir solo un dato público y continuar conversando. Con C y el comité, intentar leer el chat ordinario. Revisar el catálogo. | A y B conversan en privado. El rasgo suficiente permite acordar la entrega; con información insuficiente se puede continuar el chat. Ambos avisos siguen Publicados. C y el comité no leen el chat ordinario; el catálogo no devuelve mensajes ni rasgos privados. | PENDIENTE | PENDIENTE | PENDIENTE | FIND-26 y FIND-28 para acceso, ficha y chat con sesiones reales. |
| CA-10 | RF-10 Doble confirmación de entrega (FIND-32/36/39) | Estudiantes A, B y C | Dos avisos y entregas acordadas; en una devuelve quien no publicó; chat sin acuerdo como control | Comprobar el estado sin acuerdo. En una entrega, quien devuelve confirma Entregado y luego quien recibe confirma Recibido; en la otra, invertir el orden. Leer el estado tras cada paso y recargar. Repetir una confirmación. Con C y con un participante intentando confirmar la parte ajena, verificar la denegación. | Sin acuerdo el aviso sigue Publicado. La primera confirmación mantiene el aviso Publicado y la entrega pendiente. La segunda lo deja Recuperado una sola vez y persiste. Los controles no cambian el estado. | PENDIENTE | PENDIENTE | PENDIENTE | URL y SHA de FIND-34 con el flujo de chat y devolución; actores y avisos de prueba para los controles pendientes. |
| CA-11 | RF-11 Reporte de problema (FIND-31/39) | Estudiante A; comité para comprobar el conteo | Chat A–B; mensajes ajenos distintos para envío con y sin captura; conteo inicial de bandeja | Comprobar el conteo tras publicar, abrir el chat, enviar un mensaje ordinario y cancelar un reporte ya redactado. Reportar un mensaje de B con motivo y captura opcional. En un mensaje separado, perder la respuesta después de guardar, recargar el chat y consultar el envío; repetir con solicitudes simultáneas para el mismo reportante y mensaje. | Las acciones previas dejan intacta la bandeja. El envío explícito crea un caso con el aviso, chat y mensaje seleccionados. Tras recargar o enviar en paralelo se conserva el mismo ID y solo una fila, con el motivo original. La captura queda vinculada al caso. Una falla técnica se comunica por separado. | PENDIENTE | PENDIENTE | PENDIENTE | FIND-26, FIND-28 para entrar desde la ficha y las dos migraciones de FIND-31; control de red sobre el entorno de prueba. |
| CA-12 | RF-12 Atención de incidentes (FIND-31/14/23/39) | Comité; estudiantes A y B | Casos de CA-11; otro mensaje sin reportar; capturas pendiente y ya subida en casos distintos | Revisar motivo, mensaje seleccionado y captura. Probar que B no ve el reporte ni la captura y que un estudiante no puede resolver. Intentar resolver con captura pendiente; en un caso terminar la subida y en otro omitirla como reportante. Probar que omitir después de una subida conserva el archivo. Resolver y recargar; repetir sobre el mismo caso. En otro caso, perder la respuesta de una resolución guardada; si la relectura también falla, usar Volver a consultar. | El comité ve solo el contexto autorizado. La captura pendiente bloquea el cierre hasta que se suba o se omita. El estado y el resultado guardados se recuperan sin repetir la escritura ni sobrescribir un resultado anterior. El aviso conserva su estado. Los accesos de estudiante se deniegan según el rol y el caso. | PENDIENTE | PENDIENTE | PENDIENTE | FIND-26 y las dos migraciones de FIND-31; casos de CA-11, Storage y control de red. |
| CA-13 | RF-13 Gestión de usuarios (FIND-37/42/12/14/39) | Comité; estudiantes A y B | Incidente de CA-12 que identifica a B; cuenta B activa y bandeja de correo accesible | Abrir desde el incidente la ficha del remitente B, comprobar su identidad y confirmar la suspensión. Volver al registro y recargar. Probar acceso estudiantil de B. Desde el comité, solicitar recuperación; B abre su enlace, cambia la contraseña e intenta entrar con ella. Con A, intentar suspender, solicitar recuperación de B y elevar su propio rol. | La ficha corresponde al remitente y muestra los datos necesarios. B figura Suspendida antes y después del cambio de contraseña y sigue sin acceso estudiantil. El comité puede solicitar el correo; las operaciones administrativas y de elevación se deniegan a A. | PENDIENTE | PENDIENTE | PENDIENTE | FIND-37 y FIND-42 están en Listo en Jira. Falta registrar el recorrido de suspensión y recuperación sobre la URL y el SHA definitivos de FIND-34. |
| CA-14 | RF-14 Estadísticas (FIND-38/39) | Comité y estudiante | Datos históricos aislados de diciembre y enero; enero parte con dos pérdidas, dos hallazgos y una recuperación; un aviso publicado en diciembre tiene su segunda confirmación fechada en enero | Seleccionar enero y comparar las tres métricas con diciembre en cada conjunto histórico. Contrastar los totales de enero entre los estados de primera y segunda confirmación. Verificar las fechas y el tipo del aviso recuperado sin modificar registros compartidos ni cambiar la fecha del sistema. Probar mes sin datos, fallo de consulta y acceso estudiantil. | Enero muestra 2/2/1 antes y después de la primera confirmación y 2/2/2 tras la segunda. La publicación cuenta en su mes y la recuperación en el de la segunda confirmación. El aviso conserva su tipo. Mes vacío muestra ceros; el fallo se distingue del vacío; estudiante denegado. | PENDIENTE | PENDIENTE | PENDIENTE | FIND-26 para el panel de la versión objetivo y conjuntos históricos aislados con totales de referencia. CA-10 cubre la ejecución de ambas confirmaciones desde la interfaz. |
| CA-15 | RF-15 Instalación PWA (FIND-33/39) | Persona usuaria | URL HTTPS y SHA con el manifiesto enlazado; móvil compatible y escritorio | Abrir la URL en móvil, instalar, cerrar la pestaña y abrir desde el icono. Con conexión, navegar por Home, catálogo y detalle. Abrir la misma URL en escritorio. | La PWA se instala, abre desde el icono y navega con conexión. La URL también abre en escritorio. | PENDIENTE | PENDIENTE | PENDIENTE | FIND-34 para la versión con el manifiesto enlazado; FIND-26 y FIND-28 para navegación autenticada. |
| CA-16 | RNF-01 Estados de interfaz (FIND-25/27/28/29/30/36/39) | Persona usuaria | Móvil y escritorio; respuestas demoradas, vacías y fallidas para catálogo e historial; fallo de subida | Demorar, vaciar y hacer fallar la consulta de catálogo e historial en ejecuciones separadas. Referenciar los vacíos de CA-06 y CA-07. Comprobar error y reintento de foto según CA-04 y de catálogo tras restablecer la conexión. Registrar por pantalla y dispositivo. | Carga, vacío y error se distinguen. Al recuperar la consulta vuelven los datos y el reintento de foto usa el mismo aviso. Los mensajes y acciones están disponibles en móvil y escritorio. | PENDIENTE | PENDIENTE | PENDIENTE | FIND-26, FIND-28 y respuestas controladas para cada pantalla. |
| CA-17 | RNF-02 Permisos y privacidad (FIND-23/28/30/32/39) | Estudiantes A, B y C; comité | Sesiones autenticadas separadas de usuarios reales de prueba de Supabase Auth para A, B, C y el comité; IDs de avisos, chat, entrega, incidente y rutas de fotos/capturas de prueba | Referenciar los controles de interfaz de CA-04, CA-05, CA-07, CA-09, CA-10, CA-12 y [CA-13](#evidencia-de-ca-13-del-11122026), que reúne las pruebas de denegación de suspensión, recuperación y cambio de rol. Desde el cliente o la API de Supabase, repetir las operaciones permitidas y denegadas sobre historial, chat, archivos, confirmación, resolución y permisos usando el token de sesión del usuario de prueba correspondiente. Para demostrar las restricciones, excluir `service_role` y el SQL Editor privilegiado. Comparar el estado antes y después de la denegación. Inspeccionar los campos del catálogo. | Cada actor autorizado accede solo a su operación o recurso. Las denegaciones no revelan datos ni cambian el estado. El catálogo excluye correo, código, historial, mensajes y detalles privados de reconocimiento. | PENDIENTE | PENDIENTE | PENDIENTE | Recursos restringidos preparados y sesiones de prueba para comprobar permisos en la versión de aceptación, incluidos los controles de entrega de FIND-32. |
| CA-18 | RNF-03 Despliegue y recorrido integral (FIND-33/34/35/39) | Equipo; estudiantes A y B y comité | URL y SHA de aceptación; dispositivos, cuentas y datos controlados de los casos relacionados | Registrar URL y SHA. En web y PWA, recorrer publicación, coincidencias, búsqueda, historial, chat y devolución con las dos cuentas. En un caso separado, reportar un mensaje, revisar la captura, atender el incidente, suspender al remitente y comprobar el registro. Mostrar indicadores y referenciar la instalación y apertura de CA-15. | Los recorridos se completan en la misma versión publicada. El comité comprueba evidencia, resultado, suspensión e indicadores. Cada paso tiene resultado y evidencia vinculados para FIND-35. | PARCIAL. Recorridos web documentados. Ensayo integral web/PWA pendiente. | Producción a554335 | [Registro CA-18](#registro-ca-18) | URL y SHA de FIND-34 con los flujos integrados de FIND-26, FIND-28, FIND-31 y FIND-32; acceso de supervisión en FIND-35. |
| CA-19 | RF-06 Validación adicional en PWA (FIND-29/39) | Estudiante | Mismos datos de CA-06; PWA instalada según CA-15 | Abrir desde el icono y repetir los pasos de CA-06 en la PWA. Vincular el resultado web de CA-06 y registrar por separado la evidencia de PWA con URL y SHA. | En la PWA se cumplen los resultados de CA-06 para Todos, ambos tipos, exclusiones, búsqueda sin resultados y limpieza. | PENDIENTE | PENDIENTE | PENDIENTE | CA-06, instalación de CA-15 y URL/SHA de FIND-34; FIND-26 y FIND-28 para el catálogo de aceptación e integración de FIND-29. |

## Resultados manuales preliminares

### Ejecución anterior (`63acdc7`)

**Versión y entorno.** Commit de trabajo `63acdc7`, basado en `main` `83d5d32`. La aplicación se probó en `http://localhost:5174` conectada a `findit-dev`, con las 15 migraciones sincronizadas según el reporte de la ejecución. Los resultados de esta sección corresponden a esa versión de trabajo. La aceptación definitiva requiere registrar la ejecución sobre la URL y el SHA acordados con FIND-34.

| ID | Resultado preliminar informado | Criterios pendientes o sin resultado informado |
|---|---|---|
| CA-01 | Registro autorizado, recepción y confirmación del correo, redirección a Home y perfil `STUDENT/ACTIVE`. Se rechazaron el código vacío y el de ocho dígitos. | Confirmar el rechazo de un correo no autorizado y de un código duplicado. El reporte no detalla el intento de acceso previo a confirmar el correo. |
| CA-02 | Se superaron las ocho comprobaciones de sesión de la ejecución manual. | Repetir y documentar los resultados sobre la URL y el SHA de FIND-34. |
| CA-03 | Se superaron las diez comprobaciones de publicación, incluido doble clic, persistencia, visibilidad y el recorrido en móvil. | Repetir y documentar los resultados sobre la URL y el SHA de FIND-34. |
| CA-04 | Se superaron 14 de 15 comprobaciones, incluidos el límite exacto de 5 MiB, los archivos inválidos y la recuperación ante un fallo de subida provocado al bloquear Storage en DevTools. | Falta comprobar en `findit-dev` que otro estudiante no puede descargar directamente la foto. La ejecución no contó con un aviso restringido con fotografía. FIND-30 conserva evidencia histórica en Supabase local. |
| CA-09 | Dos estudiantes enviaron y recibieron mensajes entre sí. | Falta documentar el acceso desde ficha y coincidencia, el reconocimiento suficiente e insuficiente, el estado del aviso y los controles de privacidad ante terceros, comité y catálogo. |
| CA-11 | Se envió al comité un reporte de mensaje sin captura. | Falta documentar la vinculación al aviso, chat y mensaje, el conteo tras publicar, abrir el chat, enviar un mensaje ordinario y cancelar, el envío con captura y la idempotencia tras perder la respuesta, recargar y enviar en paralelo. |
| CA-12 | El comité visualizó el incidente, el motivo y el mensaje reportado, y pudo abrir el perfil del remitente. | Falta documentar el límite del contexto visible, la privacidad de la captura, la denegación al estudiante y la coordinación entre captura y resolución. Quedan por comprobar el resultado tras recargar, la recuperación ante respuesta incierta y que el aviso conserve su estado. |
| CA-13 | Se suspendió al estudiante desde el comité y se verificó la persistencia en PostgreSQL. Se observaron restricciones en la sesión existente y en un nuevo ingreso, además del bloqueo de rutas administrativas. | La recuperación y las denegaciones se acreditaron en otras versiones y entornos. Ver el [registro de CA-13](#evidencia-de-ca-13-del-11122026). Esta ejecución conserva su alcance original. |

### Observaciones menores de UX

- Los enlaces **Iniciar sesión** y **Cambiar de perfil** aparecen juntos.
- Una sesión estudiantil abierta al momento de la suspensión muestra inicialmente un error genérico de perfil. Al recargar, aparece el mensaje correcto de suspensión.

### Ejecución del 11/12/2026 (`058f7c6`)

**Versión y entorno.** Pruebas manuales en `http://localhost:5174` conectado a `findit-dev`. Versión funcional probada `058f7c6`, sin cambios de código posteriores para las comprobaciones adicionales. El [PR #27 de FIND-32](https://github.com/GutierrezCesar/findit/pull/27) se integró en `main` en `0c9eda3`. Las 16 migraciones estaban sincronizadas, incluida `20261210230000` de FIND-32.

| ID | Resultado preliminar informado | Criterios pendientes o sin resultado informado |
|---|---|---|
| CA-05 | Se superaron **12 de 12** comprobaciones de interfaz: catálogo, tipo, nombre, descripción, fecha, estado, autor, fotografía, navegación y ausencia de datos privados visibles. **Aviso inexistente por enlace directo (4 de 4 superadas):** 1) aparece el mensaje de aviso no disponible, 2) no se muestran datos de otro objeto, 3) no aparecen errores técnicos visibles y 4) se puede regresar al catálogo. | Pendientes únicamente el acceso directo a avisos restringidos y la inspección de la respuesta de la API. |
| CA-06 | Se superaron **10 de 10** comprobaciones. Se verificaron la búsqueda, los filtros Todos, Perdidos y Encontrados, la exclusión de objetos no relacionados y recuperados, el estado vacío, la limpieza de búsqueda y el funcionamiento móvil. | No se informó una comprobación de exclusión de un aviso restringido. La aceptación sobre la URL y el SHA de FIND-34 sigue pendiente. |
| CA-07 | El historial se actualizó con los objetos recuperados. | Evidencia parcial. Falta verificar todo el historial propio, su lectura tras recargar, la privacidad frente a otra cuenta y el estado vacío. |
| CA-08 | Se superaron **10 de 10** comprobaciones manuales. Ambos tipos de publicación se guardaron correctamente y mostraron coincidencias. Se excluyeron los avisos propios, no relacionados y recuperados. Se verificaron el estado sin coincidencias y la apertura del chat con el autor correcto. | Falta verificar la exclusión de avisos restringidos. |
| CA-09 | Se accedió al chat privado desde el detalle y se intercambiaron mensajes. Se probaron un reconocimiento insuficiente y otro suficiente. El aviso siguió abierto antes de confirmar y los detalles privados quedaron fuera del catálogo. CA-08 aporta evidencia parcial de la apertura del chat desde una coincidencia con el autor correcto. | Falta verificar la denegación de lectura del chat ordinario a un estudiante ajeno y al comité. |
| CA-10 | Se validaron ambos órdenes: para un objeto encontrado, **Entregado → Recibido**; para un objeto perdido, **Recibido → Entregado**. Cada participante confirmó su parte. La entrega quedó pendiente tras la primera confirmación y el aviso pasó a Recuperado con la segunda. El resultado persistió, el historial se actualizó, el aviso salió del catálogo disponible y desaparecieron los botones de confirmación. | Falta documentar en esta ejecución el escenario sin acuerdo y probar directamente la repetición, la confirmación por un tercero y el intento de confirmar la parte ajena. Las pruebas de César quedan como evidencia complementaria. |
| CA-14 | Totales de perdidos/encontrados/recuperados: **5/6/0** al inicio. Primera devolución: **5/7/0** antes y después de la primera confirmación, **5/7/1** al completar. Segunda devolución: **6/7/1** tras publicar y después de la primera confirmación, **6/7/2** al completar. | Falta la comparación con el mes anterior y comprobar con datos históricos aislados la separación entre el mes de publicación y el de recuperación. Esta ejecución tampoco reporta resultados para mes vacío, error de consulta ni denegación a estudiantes. |
| CA-16 | Evidencia parcial de estados vacíos en la búsqueda de CA-06 y en las sugerencias de CA-08. | Quedan pendientes los estados de carga, error y reintento, el historial vacío y la comprobación por pantalla y dispositivo. |

### Evidencia preliminar de CA-06 en findit-dev del 11/12/2026

Elissa informó a las 06:55 (hora de Lima) que probó manualmente la búsqueda con una cuenta estudiantil en `findit-dev`. La búsqueda por nombre «mochila» funcionó. **Todos** mostró las dos mochilas públicas y los filtros por tipo mostraron los resultados correspondientes. La mochila privada quedó fuera del catálogo y una búsqueda sin coincidencias mostró el estado vacío. El comentario incluye dos capturas. [Comentario y capturas en FIND-29](https://nildajob01.atlassian.net/browse/FIND-29?focusedCommentId=10151)

El SHA de esta ejecución no está consignado. FIND-29 figura **En revisión** y su integración en `main` queda por confirmar. Esta evidencia acredita la exclusión de la mochila privada en la ejecución de Elissa. Los resultados de `058f7c6` y de César en Supabase local conservan su propio alcance. La aceptación definitiva sobre FIND-34 sigue pendiente.

### Evidencia de CA-10 en Vercel del 11/12/2026

Víctor informó resultados positivos en Vercel el 11/12/2026 a las 16:21 (hora de Lima) y adjuntó dos capturas en [FIND-39](https://nildajob01.atlassian.net/browse/FIND-39). Falta consolidar esta evidencia con el SHA probado y el resultado individual de cada comprobación. Los resultados manuales de `058f7c6` en localhost conservan su registro separado.

**Ejecución de César, 19:28 (hora de Lima).** [Preview de Vercel](https://findit-aazmr578b-cesars-projects-43ccbda0.vercel.app/) conectado a `findit-dev`, SHA desplegado `963139dbd48ac63aadddeef048b433fb2775b6ee`. Aviso de prueba **Paraguas amarillo**, con dos estudiantes activos en sesiones independientes. [Comentario y dos capturas en FIND-39](https://nildajob01.atlassian.net/browse/FIND-39?focusedCommentId=10164)

1. La primera cuenta pulsó **Marcar recibido**. Se mostró «Recepción confirmada. Falta confirmar la entrega».
2. La otra cuenta pulsó **Marcar entregado**. El aviso pasó a **Recuperado**.
3. Tras recargar ambas sesiones, las dos conservaron el estado **Recuperado**.

Este Preview acredita el orden **Recibido → Entregado** y la persistencia en ambas sesiones. La ejecución local de `058f7c6` conserva la evidencia manual de ambos órdenes. Los controles de permisos, concurrencia, reintentos e idempotencia conservan sus registros históricos del PR #27 y FIND-32. [FIND-32](https://nildajob01.atlassian.net/browse/FIND-32) pasó a **Listo**. La aceptación definitiva de CA-10 sobre la URL y el SHA de FIND-34 sigue pendiente.

### Evidencia de CA-13 del 11/12/2026

[FIND-37](https://nildajob01.atlassian.net/browse/FIND-37) y [FIND-42](https://nildajob01.atlassian.net/browse/FIND-42) están cerradas en Jira (**Listo**). CA-17 reutiliza las tres denegaciones de este registro como evidencia parcial de permisos.

| Comprobación | Versión y entorno | Resultado |
|---|---|---|
| Suspensión desde el comité | `63acdc7`, `http://localhost:5174` conectado a `findit-dev` | Validada la suspensión, su persistencia en PostgreSQL y las restricciones en la sesión abierta, en un nuevo ingreso y en rutas administrativas. Ver la ejecución anterior de CA-13. |
| Restablecimiento de contraseña | [Preview del PR #28](https://github.com/GutierrezCesar/findit/pull/28), commit `663ac7d`, conectado a `findit-dev` | **11/11** comprobaciones para cuenta activa y **9/9** para cuenta suspendida. Cambiar la contraseña conservó el estado de acceso: `ACTIVE` y `SUSPENDED`, respectivamente. Ver el [registro del Preview](frontend.md#despliegue-y-pruebas-de-aceptación). |
| Denegación real de recuperación | Edge Function `findit-admin-recovery` desplegada en `findit-dev`. Prueba directa con el origen autorizado del Preview del PR #28. | Una sesión real `STUDENT/ACTIVE` solicitó la recuperación de otra cuenta de prueba. La función devolvió **HTTP 403**, código **`SIN_PERMISO`**, y no se recibió un nuevo correo de recuperación. |
| Denegaciones automatizadas de suspensión y elevación de rol | PR #27, commit `2b3e773`, Supabase local con Auth, Storage y 16 migraciones | La suite HTTP con sesiones reales rechazó la RPC de suspensión desde una cuenta estudiantil y el intento de cambiar el propio rol a `ADMIN`. Las comprobaciones SQL respaldan las restricciones. Ver la [ejecución automatizada](#nota-de-ejecución-automatizada-y-evidencias-históricas). |

**Pendientes de aceptación.** Registrar CA-13 en la URL y el SHA de FIND-34. Para CA-17, la suite local acredita las denegaciones de suspensión y elevación de rol. Sigue pendiente documentar la lectura inmediata del estado del destinatario y del rol del solicitante tras las denegaciones, como exige el control transversal de ausencia de cambios.

### Bloque 2 del 11/12/2026 (`2944e10`)

**Versión y entorno.** Ejecución manual desde la aplicación local conectada a `findit-dev`. SHA local identificado con Git: `2944e10`. Los resultados de este bloque se suman a las ejecuciones anteriores y quedan pendientes de aceptación definitiva sobre la URL y el SHA de FIND-34.

| ID | Resultado manual del bloque 2 | Controles pendientes y alcance de la evidencia |
|---|---|---|
| CA-07 | **12/13** comprobaciones manuales satisfactorias. Se verificaron el historial propio con ambos tipos de publicación, los estados Recuperado, la persistencia tras recargar, la visualización móvil mediante DevTools y la separación del historial en la interfaz entre dos estudiantes activos. | Falta comprobar el historial vacío y la denegación directa de acceso al historial ajeno mediante la API. |
| CA-09 | **6/6** comprobaciones recientes satisfactorias. Se abrió el chat, se enviaron y recibieron mensajes en ambos sentidos, se comprobó su persistencia tras recargar y se verificó que el catálogo no mostraba mensajes privados. | Falta comprobar el reconocimiento en chats independientes y ejecutar los controles directos de lectura del chat ordinario con un tercero y con el comité. |
| CA-11 | **10/10** comprobaciones recientes satisfactorias. Abrir el chat, enviar mensajes y cancelar un reporte no generaron incidentes. Se envió un reporte con motivo y captura. Se observó un solo incidente, que persistió al recargar. Datos del caso: objeto **Paraguas amarillo**, motivo **Reporte prueba**, remitente **Estudiante de prueba FIND-33**. La ejecución de `63acdc7` conserva el resultado del envío sin captura. | El conteo observado corresponde al envío manual de este bloque. Falta documentar aquí el control de publicar un aviso y comprobar por API la vinculación y la idempotencia al perder la respuesta o enviar en paralelo. Las regresiones históricas de FIND-31 en `758a548` se registran por separado como evidencia de Supabase local. |
| CA-12 | El incidente figuraba inicialmente **Pendiente**. El comité vio el motivo, el mensaje seleccionado, el objeto asociado y la captura. La interfaz no mostró toda la conversación. Se abrió correctamente la ficha del remitente. Se registró el resultado, el caso pasó a **Atendido** y el estado y el resultado persistieron tras recargar. La interfaz no permite editar el resultado. Al finalizar, el objeto estaba disponible y el estudiante de prueba FIND-33 seguía `ACTIVE`. La bandeja mostraba un incidente atendido y uno pendiente, contados por las filas de la tabla porque no hay contador numérico explícito. | El estado inicial del objeto no se registró explícitamente, por lo que su disponibilidad final es una observación y queda pendiente una comparación formal antes y después. Faltan los controles directos de privacidad del reporte y la captura, denegación de resolución al estudiante, resolución con captura pendiente, omisión antes y después de subir, repetición de la resolución y recuperación ante una respuesta incierta. Las pruebas históricas de FIND-31 se registran aparte. |

#### Observaciones de UX del bloque 2

1. Al volver desde el perfil del remitente, la aplicación lleva al registro en lugar del incidente de origen.
2. El borrador del resultado se pierde al salir de la pantalla sin guardar.
3. La vista no identifica explícitamente al reportante. Queda por revisar si el requisito exige mostrarlo.
4. El motivo y la fecha aparecen pegados en la bandeja.

### Bloque 3 del 11/12/2026 (`439b276`)

**Versión y entorno.** Pruebas manuales preliminares en la aplicación local conectada a `findit-dev`. SHA local identificado mediante Git: `439b276`. La aceptación definitiva sobre la URL y el SHA de FIND-34 sigue pendiente.

| ID | Resultado manual informado | Criterios pendientes o sin resultado informado |
|---|---|---|
| CA-14 | La consulta a `findit_admin_monthly_statistics` devolvió **HTTP 200**. Se simuló un fallo bloqueando la petición en DevTools. Se superaron **6/6** comprobaciones de error y recuperación: mensaje específico, distinción frente al estado vacío, botón **Reintentar** y recuperación de los indicadores sin perder la sesión. | Quedan pendientes la consulta real de un mes sin datos, la comparación con el mes anterior y la separación de los meses de publicación y recuperación con datos históricos controlados, además del rechazo con una sesión estudiantil. |
| CA-16 | **Catálogo: 7/8** comprobaciones satisfactorias. La consulta devolvió **HTTP 200**. Se provocó un error controlado, apareció **Reintentar carga** y se recuperaron los datos y la sesión. Durante el fallo se conservaron los 16 resultados previamente cargados. **Historial: 7/7** comprobaciones satisfactorias de carga normal, error, reintento, recuperación y persistencia de estados y sesión. | No se observó el indicador específico de carga del catálogo. Solo apareció **Comprobando tu sesión**. Quedan pendientes el historial vacío y la comprobación por pantalla y dispositivo en la versión de aceptación. |

**Observación de UX.** Al fallar la consulta desde **Mis publicaciones**, aparecen simultáneamente **No se pudo cargar el catálogo** y **No se pudo cargar tu espacio de estudiante**. Se recomienda mostrar un mensaje específico del historial.

## Validación en producción del 12/12/2026

**Responsable:** Nilda. **SHA desplegado:** `a55433504070c8378c89bc8a9702074bcba40d77`. **Backend:** `findit-dev`. [URL de producción](https://project-u01er.vercel.app/)

Esta sección registra comprobaciones parciales de la versión desplegada. Los resultados históricos conservan sus SHA y entornos. Los cuatro casos mantienen pendiente su cierre de aceptación.

### CA-14 · Estadísticas

- **8/8 comprobaciones funcionales satisfactorias.** Se visualizaron los indicadores de perdidos, encontrados y recuperados. Funcionaron los filtros de mes y año, la comparación con el mes anterior y la actualización al cambiar de período.
- Un mes sin registros mostró los tres indicadores en cero. Al regresar al período actual se restauraron sus indicadores.
- Una sesión estudiantil recibió **Pantalla no disponible** al abrir la ruta administrativa de estadísticas. Este resultado acredita el bloqueo de la ruta en la interfaz.
- **Pendiente para este SHA:** evaluar la cobertura de la denegación directa de la RPC de estadísticas. La separación entre meses de publicación y recuperación, el efecto de la doble confirmación y la recuperación ante errores conservan sus evidencias históricas en las ejecuciones de `5a2ff5a`, `058f7c6` y `439b276`, respectivamente.

### CA-16 · Estados de interfaz

- **Catálogo:** con 3G la consulta devolvió HTTP 200 en 185 ms. Con el perfil personalizado de 3000 ms devolvió HTTP 200 en 3,58 s y 15 resultados. Se observó **Comprobando tu sesión**. El indicador específico de carga del catálogo quedó sin acreditar.
- El bloqueo aislado del catálogo mostró su mensaje específico y el botón **Reintentar carga**. La recuperación pasó **5/5** comprobaciones.
- El bloqueo aislado del historial mostró **No se pudo cargar tu historial** y **Reintentar carga**. Se conservaron las 10 publicaciones previamente cargadas. La recuperación pasó **4/4** comprobaciones.
- En emulación móvil, los mensajes fueron legibles, el reintento funcionó y los datos se recuperaron. Se desactivaron todos los bloqueos de DevTools al finalizar.
- **Observaciones de UX:** el error del catálogo puede aparecer junto al mensaje genérico del espacio estudiantil. Los errores del catálogo y del historial también aparecen en otras pantallas estudiantiles.
- **Pendiente:** acreditar el indicador específico de carga del catálogo y complementar los estados vacíos y el reintento de fotografías con las evidencias de Elissa y Víctor.

### CA-17 · Seguridad y privacidad

- **Protección de rutas administrativas: 5/5. Privacidad del catálogo: 7/7.** La respuesta de `findit_catalog` incluyó 15 avisos y solo los campos `id`, `report_type`, `title`, `description`, `incident_date`, `status`, `full_name` y `photo_path`.
- La consulta de perfil devolvió `access_status: ACTIVE`. Queda pendiente acreditar directamente el rol `STUDENT` mediante `findit_current_profile`.
- **Historial propio: 4/4.** Los 10 registros pertenecían al mismo usuario autenticado: ocho publicados y dos recuperados.
- Las seis conversaciones devueltas correspondían a la participación de la cuenta autenticada: dos como solicitante y cuatro como propietaria del aviso.
- **Alcance y pendiente:** las consultas de catálogo, perfil, historial y conversaciones fueron lecturas normales autorizadas. No hubo escrituras. Los controles directos de denegación conservan sus evidencias históricas. Falta evaluar su cobertura sobre la versión definitiva.

### CA-13 · Administración de usuarios

- El comité abrió el registro, las fichas de estudiantes y la ficha del remitente desde un incidente ficticio de FIND-37. Se visualizaron los estados de acceso y la opción de recuperación.
- **Restricción de acceso: 4/4.** La cuenta Estudiante de prueba FIND-37 ya estaba suspendida. Tras recargar, la suspensión persistió. Se denegó el acceso a Home y a las funcionalidades estudiantiles, y se mostró el mensaje de suspensión.
- **Alcance y pendiente:** en esta ejecución no se suspendieron cuentas ni se cambiaron contraseñas. La suspensión, el restablecimiento y las denegaciones administrativas conservan el [registro histórico de FIND-37 y FIND-42](#evidencia-de-ca-13-del-11122026). Falta completar la cobertura del recorrido y de los controles directos en la versión de aceptación.

### Segundo bloque manual · Publicación, devolución e incidentes

Nilda asumió la ejecución de los siete casos originalmente asignados a Víctor. Este bloque corresponde al 12/12/2026 en la URL de producción indicada arriba, con el SHA `a55433504070c8378c89bc8a9702074bcba40d77` conectado a `findit-dev`. Participaron **Nilda Demo** y **Estudiante de prueba FIND-33** en sesiones independientes. Se usaron dos avisos ficticios e independientes llamados **Estuche violeta FIND39**. Los resultados de Víctor y las demás evidencias históricas conservan su registro.

#### CA-03 · Publicaciones

- **Primera publicación: 6/6** comprobaciones satisfactorias, compartidas con CA-04. Nilda Demo publicó una pérdida sin fotografía y FIND-33 publicó un hallazgo con fotografía.
- Ambos avisos aparecieron en Home como **Publicado** y fueron visibles desde las dos cuentas. Se comprobó el historial y la persistencia de la primera publicación. El catálogo pasó de 15 a 17 avisos.
- El doble clic, el formulario inválido y la publicación móvil conservan la evidencia de las ejecuciones anteriores.

#### CA-04 · Fotografías

- Se publicaron correctamente un aviso sin foto y otro con una foto válida. La foto se mostró en el catálogo desde ambas cuentas. Se utilizó una imagen ficticia de botas como archivo de prueba, aunque el aviso describía un estuche.
- Los límites de tamaño, los archivos inválidos, el reintento de subida y las restricciones directas de Storage conservan su evidencia histórica. Este bloque acredita la publicación y la visualización de la foto en el catálogo.

#### CA-08 · Coincidencias

- Al publicar el hallazgo apareció **Pérdidas parecidas**, incluido el aviso perdido **Estuche violeta FIND39**. Las sugerencias visibles eran del tipo opuesto y ofrecían **Ver detalle** y **Abrir chat privado**.
- También apareció **Estuche de violín morado**. Se registra como observación de precisión de las coincidencias, con clasificación de defecto aún sin confirmar.
- Las coincidencias en ambos sentidos, el escenario sin coincidencias y los controles de exclusión conservan sus evidencias anteriores.

#### CA-09 · Chat privado

- Nilda Demo y FIND-33 intercambiaron mensajes, reconocieron el objeto mediante un rasgo ficticio reservado y coordinaron la entrega. **Abrir chat privado** estaba deshabilitado en publicaciones propias y habilitado en publicaciones de la otra cuenta.
- **Comprobaciones adicionales: 3/3.** Los mensajes persistieron al recargar ambas sesiones, el aviso seguía **Publicado** antes de confirmar la devolución y el detalle público no mostró mensajes ni el rasgo privado.
- El reconocimiento insuficiente y la denegación de acceso al chat ordinario a terceros y al comité conservan su evidencia histórica.

#### CA-10 · Doble confirmación

- **Primera confirmación: 6/6.** Nilda Demo marcó **Recibido**. La interfaz mostró la recepción confirmada y la entrega pendiente. La confirmación persistió al recargar.
- Después, FIND-33 marcó **Entregado** y el chat mostró que ambas personas habían confirmado. El hallazgo de FIND-33 pasó a **Recuperado** y siguió en su historial. El catálogo pasó de 17 a 16 avisos. Desde ambas cuentas, la búsqueda **Estuche violeta FIND39** devolvió únicamente la pérdida de Nilda Demo, que permaneció **Publicado**.
- **Observación y pendiente.** Los avisos eran registros independientes con el mismo nombre. El encabezado del chat no distinguía visualmente el tipo de aviso y eso generó confusión. Falta verificar el `report_id` de la conversación para acreditar que se recuperó el aviso asociado correcto. La diferencia observada queda sin clasificar como defecto.
- El orden inverso, la concurrencia, los reintentos y las denegaciones conservan sus evidencias históricas.

#### CA-11 · Reporte de incidentes

- **Primera parte: 7/7. Envío definitivo: 8/9**, con una comprobación sin ejecutar. **Resultado acumulado corregido: 15/16.** Enviar mensajes normales y cancelar un reporte no generaron incidentes. El formulario permitió introducir un motivo y ofreció adjuntar una captura.
- Se envió explícitamente un reporte sin captura. La bandeja pasó de dos a tres incidentes. El nuevo incidente apareció **Pendiente**, con el motivo, el mensaje seleccionado y el aviso asociado **Estuche violeta FIND39**, y persistió al recargar.
- La comprobación de envío definitivo con captura quedó sin ejecutar por omisión durante la prueba. El comité mostró correctamente **Sin captura adjunta**. La omisión queda registrada como parte de la ejecución. El envío con captura, la pérdida de respuesta y la idempotencia conservan sus evidencias históricas.

#### CA-12 · Gestión de incidentes

- La bandeja empezó con tres incidentes: dos pendientes y uno atendido. El comité vio el motivo, el mensaje reportado y el nombre del aviso asociado. La interfaz mostró el mensaje seleccionado sin exponer toda la conversación. Desde el incidente se abrió la ficha correcta del remitente FIND-33.
- **Comprobaciones finales: 10/10.** La pérdida estaba **Publicado** antes de resolver y siguió **Publicado** después. Se registró el resultado y el incidente pasó de **Pendiente** a **Atendido**. El estado y el resultado persistieron al recargar. La interfaz no permitió editar el resultado.
- La bandeja terminó con tres incidentes: uno pendiente y dos atendidos. FIND-33 conservó su estado **Activa**. No se suspendieron cuentas. Persistió la observación visual del motivo pegado a la fecha en la bandeja.
- La privacidad, la captura pendiente, la omisión de captura, la resolución repetida y la recuperación ante una respuesta incierta conservan sus evidencias históricas.

## Registro de fallos / correcciones (cierre)

| ID caso | Pasos (resumen) | Impacto | Tarjeta correctiva enlazada | Resultado tras corrección (commit integrado) | Estado |
|---|---|---|---|---|---|
| PENDIENTE | PENDIENTE | PENDIENTE | PENDIENTE | PENDIENTE | PENDIENTE |

## Criterio de cierre

- Registrar por caso los pasos, resultado esperado y obtenido, URL, SHA y evidencia. Cuando corresponda, distinguir móvil, escritorio y PWA.
- Registrar cada fallo con sus pasos, impacto y tarjeta correctiva. Resolver los defectos que bloquean la demo y repetir el caso en el commit integrado. Documentar la decisión del equipo y la tarjeta de los defectos menores aceptados o diferidos.
- Entregar la matriz revisada a [FIND-34](https://nildajob01.atlassian.net/browse/FIND-34) y [FIND-35](https://nildajob01.atlassian.net/browse/FIND-35). Incorporarla al índice de supervisión cuando esté disponible y comprobar el acceso de la cuenta supervisora.

## Nota de ejecución automatizada y evidencias históricas

| Referencia | Versión y entorno | Resultado registrado |
|---|---|---|
| Evidencia técnica original de la matriz | `feat/FIND-32-devolucion`, `b3c0b42`, 2026-12-10 | Lint y build registrados como correctos. La ejecución de `node --test src/features/incidentes/incidentes.test.js src/features/usuarios/usuarios.test.js` registró 16 pruebas correctas. |
| Evidencia complementaria de César para [FIND-32](https://nildajob01.atlassian.net/browse/FIND-32) | PR #27, Supabase local | César registró resultados satisfactorios en permisos HTTP y controles de confirmación, reintentos que preservan la fecha de recuperación y cuatro escenarios de concurrencia con confirmaciones simultáneas o chats competidores. Ver [evidencia de devolución](find-32-evidencia-devolucion.md). |
| Suites de permisos que respaldan [CA-13](#evidencia-de-ca-13-del-11122026) | PR #27, `2b3e773`, Supabase local, reconstrucción de 16 migraciones | Código de salida 0 en `permissions.mjs`, `findit_admin_users.sql` y `findit_auth.sql`. [Registro de la segunda corrección](find-32-evidencia-devolucion.md#verificación-de-la-segunda-corrección). |
| Regresiones de [FIND-31](https://nildajob01.atlassian.net/browse/FIND-31) | `758a548`, Supabase local | César registró recuperación tras corte y recarga, seis solicitudes simultáneas con el mismo ID, coordinación con Storage y relectura de la resolución. |
| PWA de [FIND-33](https://nildajob01.atlassian.net/browse/FIND-33) | Previews de FIND-34 `866ba23` y `e9760a6`, Safari en iPhone | Jira registra instalación, apertura desde el icono y recorrido en iPhone. |
| Estadísticas de [FIND-38](https://nildajob01.atlassian.net/browse/FIND-38) | Integración `9f72558`, validación registrada en `findit-dev` | Jira registra totales contrastados, filtros, comparación mensual, estado sin datos y control por rol. |

## Bloque 3 · Seguridad y estadísticas

La segunda corrección del **PR #27, commit 2b3e773**, se probó en Supabase local reconstruido con 16 migraciones, Auth y Storage. Las suites HTTP y SQL citadas a continuación terminaron con código 0. Las pruebas simuladas se identifican por separado. [Registro de ejecución del PR #27](find-32-evidencia-devolucion.md#verificación-de-la-segunda-corrección)

### Evidencias automatizadas por control

| Casos | Prueba, versión y entorno | Resultado documentado y alcance |
|---|---|---|
| CA-01 · Alta | **PR #27 local.** [findit_auth.sql, líneas 72–174](../supabase/tests/findit_auth.sql) y [permissions.mjs, líneas 128–155](../supabase/tests/permissions.mjs). [operaciones.test.js, línea 38](../src/features/auth/operaciones.test.js) simula la cuenta sin confirmar. [FIND-26](../supabase/FIND-26.md) documenta pasadas de Node y navegador con simulaciones. | Se acreditaron rechazo de código duplicado, correo excluido, rechazo HTTP de alta excluida y transición de PENDING_EMAIL a ACTIVE. El ingreso real antes de confirmar quedó acreditado en la ejecución posterior de César. |
| CA-04 y CA-17 · Foto restringida | **PR #27 local.** [permissions.mjs, líneas 255–267](../supabase/tests/permissions.mjs). Reutilizar los [resultados históricos de FIND-30](../src/features/fotos/evidencia/resultados.json) en Supabase local. | A descargó el objeto restringido, B recibió una denegación para el mismo objeto y pudo descargar uno visible. FIND-30 registró un 404 para el segundo estudiante. Sigue pendiente la comprobación con un aviso de prueba en la versión de aceptación. |
| CA-05, CA-06, CA-08 y CA-17 · Detalle, catálogo y exclusiones | **PR #27 local.** [permissions.mjs, líneas 194–226](../supabase/tests/permissions.mjs). [find27-usabilidad.spec.mjs, línea 115](../tests/find27-usabilidad.spec.mjs) cubre detalle denegado e inexistente con datos simulados. La [bitácora FIND-28](../odd/tasks/find28-catalog-detail.md) registra 26/26 en escritorio y móvil para el candidato del PR #24, sin SHA consignado para esa corrida. [coincidencias.test.js, línea 9](../src/features/reportes/coincidencias.test.js) cubre selección de candidatos de prueba. | La API excluyó el aviso restringido y los campos privados. El control de aviso inexistente ya consta en la prueba manual. La prueba unitaria de coincidencias y el filtro del catálogo aportan cobertura combinada. La ejecución posterior de César acreditó la exclusión con catálogo real local y la función de coincidencias. |
| CA-07, CA-09 y CA-17 · Historial ajeno y chat ordinario | **PR #27 local.** [permissions.mjs, líneas 194–197 y 235–244](../supabase/tests/permissions.mjs). [find27-integracion.spec.mjs, línea 34](../tests/find27-integracion.spec.mjs) se ejecutó en Chromium con dos sesiones de Supabase local en [adc4eed](../odd/tasks/find27-integracion.md). [find27.spec.mjs, línea 11](../tests/find27.spec.mjs) cubre conversaciones independientes en demo. | La API devolvió cero filas de historial ajeno y cero mensajes al tercero y al comité, con lecturas autorizadas de control. La integración documentó historial y recarga. La ejecución posterior de César acreditó el historial vacío y el reconocimiento en dos chats independientes. |
| CA-10 y CA-17 · Confirmación, permisos, repetición y concurrencia | **PR #27 local.** [permissions.mjs, líneas 269–282](../supabase/tests/permissions.mjs), [find32.sql, líneas 19–52](../supabase/tests/find32.sql) y [find32_concurrency.mjs, líneas 48–80](../supabase/tests/find32_concurrency.mjs). | Reutilizar el resultado del PR #27 para confirmación autorizada, tercero y parte ajena, fecha estable en el reintento y cuatro escenarios concurrentes. La evidencia de Víctor en Vercel mantiene pendiente el SHA y los resultados individuales. |
| CA-11, CA-12 y CA-17 · Envío, captura, privacidad y resolución | **PR #27 local.** [permissions.mjs, líneas 284–392](../supabase/tests/permissions.mjs). Reutilizar las [regresiones FIND-31](../odd/tasks/find31-incidentes.md) de **758a548 en Supabase local** para [resiliencia.local.spec.mjs, líneas 58, 79 y 108](../tests/incidentes/resiliencia.local.spec.mjs). [adaptador-supabase.test.js, línea 138](../src/features/incidentes/adaptador-supabase.test.js) simula el fallo de la relectura. | Se acreditaron vinculación al chat y mensaje, seis solicitudes con un ID, privacidad, coordinación con Storage, omisión, resolución y recuperación tras perder la respuesta. La ejecución posterior de César acreditó **Volver a consultar** tras una segunda falla en navegador, el conteo al publicar y la comparación del mismo aviso antes y después de atender. |
| CA-14 y CA-17 · Separación mensual, vacío, fallo y rol | **PR #27 local.** [findit_statistics.sql, líneas 41–52 y 76–129](../supabase/tests/findit_statistics.sql). [integracion.spec.mjs, líneas 15, 34 y 50](../tests/estadisticas/integracion.spec.mjs) simula comparación, error y reintento, y rechazo. La [bitácora FIND-38](bitacora-ia.md) registra cuatro pruebas en Edge sin SHA individual. La validación de FIND-38 en findit-dev para 9f72558 figura en las evidencias históricas. | El cálculo por mes, el cambio tras la segunda confirmación y la denegación al estudiante tienen evidencia técnica. Falta documentar en la versión de aceptación la interfaz con separación de fechas de publicación y recuperación, mes vacío y error recuperable. |
| CA-17 · Operaciones administrativas | Reutilizar el [registro único de CA-13](#evidencia-de-ca-13-del-11122026), que identifica la ejecución en findit-dev y las suites del PR #27 local. | Las tres denegaciones están acreditadas en sus respectivos entornos. La ejecución posterior de César acredita el rol y estado del solicitante tras el intento de elevación. FIND-37 respalda el estado del destinatario tras la suspensión denegada. |

### Ejecución de César del 11/12/2026 (5a2ff5a)

**Versión y entorno.** SHA probado: 5a2ff5a7bc1b346273e7d85a74111675194f9745. Supabase local descartable con Docker, Auth y Storage locales, cuentas y datos ficticios, Vite y Chromium. El adjunto **FIND-39-evidencia-5a2ff5a.zip** contiene RESULTADOS.md, cinco registros de ejecución y ocho capturas. Las dos ejecuciones SQL terminaron con código 0 y ROLLBACK. Pasaron cuatro escenarios de navegador entre la ejecución inicial y la continuación. CA-12 pasó en la continuación tras corregir el selector del formulario del comité, sin cambios en la aplicación. [Resultados SQL en Jira](https://nildajob01.atlassian.net/browse/FIND-39?focusedCommentId=10162) · [Resultados consolidados y ZIP en Jira](https://nildajob01.atlassian.net/browse/FIND-39?focusedCommentId=10163)

| Caso | Comprobación nueva y evidencia | Evidencia reutilizada o límite |
|---|---|---|
| CA-01 | Auth rechazó el ingreso antes de confirmar con email_not_confirmed. El correo no autorizado y el código duplicado devolvieron HTTP 500 de Auth, sin crear usuarios. La interfaz mostró el rechazo en ambos casos. Ver restantes.txt, navegador-inicial.txt y las tres capturas de CA-01. | Acredita los tres controles negativos en local. El HTTP 500 es el resultado observado. |
| CA-04 | El propietario abrió el detalle y vio su foto privada. Otra cuenta abrió el mismo enlace y no vio la foto. Ver navegador-continuacion.txt y las capturas de CA-04 y CA-05. | La denegación de la descarga directa del mismo objeto en Storage se acredita con el PR #27. El ZIP comprueba la vista de detalle, sin una nueva descarga directa como segundo estudiante. |
| CA-05 | El dueño abrió el detalle restringido, otra cuenta abrió un detalle visible y recibió «Reporte no disponible» al abrir el restringido. El control PostgreSQL verificó las proyecciones y la exclusión del detalle privado para la otra cuenta. Ver controles-sql.txt, navegador-continuacion.txt y CA-05-detalle-restringido.png. | El ZIP aporta comprobación SQL y de interfaz. La inspección HTTP de campos del catálogo y el detalle conserva la evidencia del PR #27. |
| CA-06 | La búsqueda con datos locales devolvió solo los dos avisos visibles del conjunto controlado. El aviso restringido quedó fuera y limpiar borró la búsqueda. Ver controles-sql.txt y navegador-inicial.txt. | La ejecución previa conserva la evidencia de los demás filtros y del recorrido móvil. |
| CA-07 | Una cuenta nueva obtuvo historial vacío en el servicio y en la interfaz. PostgreSQL no devolvió filas del historial ajeno para la segunda cuenta. Ver restantes.txt, controles-sql.txt, navegador-inicial.txt y CA-07-historial-vacio.png. | El control HTTP directo del historial ajeno ya está acreditado en el PR #27. |
| CA-08 | Entre dos hallazgos del mismo nombre y tipo opuesto al aviso de origen, el catálogo excluyó el restringido y la función de coincidencias devolvió solo el visible. Ver restantes.txt y RESULTADOS.md. | Acredita el control con catálogo real local y la función de coincidencias. |
| CA-09 | Dos chats independientes conservaron mensajes con detalle suficiente e insuficiente. El dueño del aviso pudo leer ambos y cada interlocutor quedó fuera del otro chat. El tercero y el comité no pudieron leer el chat ordinario sin reporte. Ver restantes.txt y RESULTADOS.md. | El acceso del comité al contexto seleccionado de un mensaje reportado conserva la evidencia de FIND-31. |
| CA-11 | Publicar una pérdida dejó intacto el número de incidentes. Ver controles-sql.txt. | Los envíos manuales con y sin captura conservan sus registros. La vinculación y la idempotencia conservan la evidencia de FIND-31 y del PR #27. |
| CA-12 | El incidente quedó resuelto y se comprobó que la fila completa del aviso era idéntica antes y después. En navegador se perdió la respuesta de resolución y falló la primera relectura. **Volver a consultar** recuperó el resultado con una sola escritura. Ver incidente-sql.txt, los registros de navegador y las dos capturas de CA-12. | Los controles de permisos, captura pendiente, omisión y resolución repetida conservan la evidencia de FIND-31 y del PR #27. |
| CA-14 | El mismo aviso contó una pérdida y cero recuperaciones en diciembre de 2041, y cero publicaciones y una recuperación en enero de 2042. Ver controles-sql.txt. | La separación mensual está acreditada en SQL local. El mes vacío y el rechazo a estudiantes conservan la evidencia técnica anterior. Esta ejecución no acredita la presentación de esos datos en la interfaz de FIND-34. |
| CA-17 | El solicitante conservó STUDENT/ACTIVE después de la elevación de rol denegada. Ver restantes.txt. Los demás controles de lectura se referencian desde CA-04 a CA-09 y CA-12. | Reutilizar [CA-13 y FIND-37](#evidencia-de-ca-13-del-11122026) para la denegación de suspensión con destinatario ACTIVE y para la recuperación denegada. Las denegaciones automatizadas del PR #27 conservan su versión original. |

### Comprobaciones manuales de lectura

- **CA-04, CA-05 y CA-07.** Los controles de Storage y de API ya tienen evidencia local. Si se recogen en el entorno publicado, reutilizar un aviso restringido con foto y dos sesiones de prueba para registrar en una sola pasada la descarga denegada de B, la proyección de catálogo y detalle y el historial ajeno.
- **CA-14 y CA-16.** En la versión de aceptación falta observar la comparación mensual y el mes vacío en la interfaz y verificar el rechazo a estudiantes. El error recuperable ya tiene evidencia preliminar. Para CA-16 queda el indicador específico de carga del catálogo con una consulta demorada. Reutilizar el historial vacío acreditado en CA-07.

### Comprobaciones que requieren un entorno aislado

- **CA-10.** El paquete de César no incluye la ejecución de Víctor. Si la consolidación de su evidencia en Vercel deja controles sin cubrir, usar una instancia aislada para los escenarios que requieran escrituras o reintentos.
- **CA-14.** Para mostrar en la interfaz la separación mensual, usar datos históricos preparados con totales de referencia. Si faltan, prepararlos en aislado sin alterar registros ni fechas de findit-dev.
- Reutilizar las pruebas locales ya registradas de alta, coincidencias, chat, incidentes y permisos. Repetir con datos desechables cuando cambie el comportamiento bajo prueba o se necesite evidencia de una versión distinta.

### Aceptación definitiva sobre FIND-34

- Fijar URL y SHA de aceptación. Asociar cada resultado a la versión y al entorno efectivamente probados.
- Consolidar el reporte de Víctor de CA-10 en Vercel con su SHA probado y los resultados individuales. La ejecución separada de César ya tiene SHA y pasos documentados. Reutilizar las evidencias históricas para los controles que acreditan.
- Registrar en **Obtenido**, **Versión** y **Evidencia** únicamente la ejecución de aceptación del caso con la URL y el SHA acordados. Los resultados de las ejecuciones posteriores se detallan por caso y versión.

### Resultados adicionales registrados en Jira el 12 de diciembre

En producción, sobre `a55433504070c8378c89bc8a9702074bcba40d77`, Elissa registró CA-06 aprobado (búsqueda, filtros, catálogo restaurado y resultado vacío) y CA-07 aprobado para el aislamiento observado entre dos sesiones. En Android, CA-19 quedó parcial: la búsqueda funcionó en Chrome y quedó pendiente repetirla desde la aplicación instalada. CA-15 falló al abrirse el acceso directo dentro de Chrome. [Comentarios y capturas de FIND-39](https://nildajob01.atlassian.net/browse/FIND-39)

En el Preview `f9c7805`, el emulador reprodujo el acceso directo. En `8a8abb7`, Chrome 91 ofreció instalar FindIt e inició el proceso. Al revisar las aplicaciones instaladas, solo permanecía el acceso directo del Preview anterior. La apertura independiente y la búsqueda desde la aplicación instalada siguen pendientes, al igual que el ensayo integral CA-18 con el equipo. [Corrección y Preview del PR 33](https://github.com/GutierrezCesar/findit/pull/33)

### Registro CA-18

Consolidación de evidencias del despliegue de FIND-34 en https://project-u01er.vercel.app/ con findit-dev y SHA `a55433504070c8378c89bc8a9702074bcba40d77`. Este registro reutiliza las pruebas documentadas de Nilda y Elissa.

| Tramo | Resultado observado |
| --- | --- |
| Publicación, coincidencias, búsqueda e historial | Dos estudiantes publicaron una pérdida y un hallazgo. Apareció la coincidencia «Estuche violeta FIND39». Se consultaron Home e historial y se probó la búsqueda en web (CA-03, CA-06, CA-07 y CA-08). |
| Chat y devolución | Hubo intercambio de mensajes. La primera confirmación persistió al recargar y la segunda dejó el hallazgo como recuperado. Falta contrastar el identificador del aviso asociado según CA-10. |
| Incidente y comité | El comité atendió el reporte enviado sin captura. El resultado persistió. La revisión de una captura y la suspensión del remitente en este recorrido siguen pendientes. |
| Indicadores | CA-14 documenta la consulta mensual, la comparación con el mes anterior y el mes vacío. |
| Apertura desde el ícono | En Android 11 con Chrome 91, la revisión del Preview 8a8abb7 encontró únicamente el acceso directo del Preview anterior. Quedan pendientes la apertura independiente y la navegación por Home, catálogo, detalle y búsqueda en la aplicación instalada. |

Para la aceptación del recorrido completo se requiere evidencia web y PWA sobre la misma versión. [Evidencias en FIND-39](https://nildajob01.atlassian.net/browse/FIND-39) · [Ensayo de FIND-35](https://nildajob01.atlassian.net/browse/FIND-35)
