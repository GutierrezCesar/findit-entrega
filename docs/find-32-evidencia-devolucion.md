# FIND-32 · Devolución en el chat

Validación en Supabase local con dos sesiones de estudiantes ficticios. La implementación parte de main con FIND-31 y adapta la propuesta de Víctor del [PR #26](https://github.com/GutierrezCesar/findit/pull/26). La migración 20261210230000 sigue a 20261210180000. Las pruebas descritas en esa sección se ejecutaron antes del despliegue en findit-dev.

| Caso | Resultado observado |
|---|---|
| Conversar sin confirmar | [Sigue abierto](evidencia/find32/01-inicial.png) |
| El autor del hallazgo confirma en escritorio | [El móvil espera la recepción](evidencia/find32/02-pendiente.png) incluso después de recargar |
| El receptor confirma en móvil simulado | [Recuperado](evidencia/find32/03-recuperado.png) en ambas sesiones |
| El autor de una pérdida confirma primero | El aviso espera la entrega. La segunda acción lo recupera |
| Repetir cada acción | Dos confirmaciones y una única fecha de recuperación |
| Otra conversación del aviso | No muestra confirmaciones ajenas y no puede intervenir |


## Validación en findit-dev

La migración `20261210230000` se aplicó después de comprobar que el respaldo de PostgreSQL podía leerse. Su versión y nombre quedaron registrados en el historial de migraciones. El PR #27 se integró en `main` con el commit `0c9eda3`. [PR #27](https://github.com/GutierrezCesar/findit/pull/27) · [FIND-32](https://nildajob01.atlassian.net/browse/FIND-32)

| Entorno | Resultado |
| --- | --- |
| PostgreSQL de findit-dev | Con dos perfiles de estudiante bajo el rol `authenticated`, la primera confirmación dejó pendiente la devolución y la segunda marcó el objeto como recuperado. Se rechazó una acción con el rol incorrecto y los reintentos conservaron la fecha y las dos filas esperadas. Se revirtió la transacción de prueba. |
| Aplicación local conectada a findit-dev | Nilda informó que probó ambos órdenes de confirmación con un objeto perdido y uno encontrado. El estado se conservó al recargar y el total de recuperados pasó de 0 a 2 al completar las confirmaciones de ambos objetos. |
| Despliegue de Vercel | El despliegue verificado del commit `0c9eda3` incluye el PR #27. Sigue pendiente la evidencia del recorrido de devolución con dos sesiones en el navegador, caso CA-10 de FIND-39. |

[Aplicación en Vercel](https://project-u01er.vercel.app/) · [Despliegue verificado](https://vercel.com/cesars-projects-43ccbda0/findit/6cZUvzhsEWBRfHPjAcBryLdvfTYe) · [FIND-39](https://nildajob01.atlassian.net/browse/FIND-39)

## Reproducción

1. Usar una instancia local desechable con las 16 migraciones y seed.sql. Ejecutar supabase/tests/find32.sql con psql y ON_ERROR_STOP=1. El script revierte sus datos.
2. Configurar las variables de integración de FIND-27 con la URL local, la clave pública y dos cuentas activas distintas. Ejecutar `npx playwright test -c tests/find32.config.mjs`. Las capturas solo incluyen el panel de devolución.
3. Comprobar también las pruebas de integridad, concurrencia y permisos descritas en supabase/README.md. Ejecutar `node --test`, `npm run lint` y `npm run build`.

Antes de desplegar, coordinar con Nilda la migración aprobada y comprobar que solo haya una versión de FIND-32. No ejecutar también la migración anterior del PR #26.

## Correcciones de la revisión de Nilda · PR #27

La reserva independiente deja de estar autorizada para clientes: `findit_reserve_delivery` conserva su firma para uso del ejecutor interno y pierde `EXECUTE` para `PUBLIC`, `anon`, `authenticated` y `service_role`. Además valida los roles canónicos: en `FOUND` entrega el autor; en `LOST` recibe el autor. `findit_confirm_delivery_auto` valida la acción y el actor antes de reservar y conserva el bloqueo del reporte durante la reserva y su primera confirmación. Un rechazo revierte cualquier cambio; una conversación competidora no puede sustituir la elegida.

Se corrigió la migración 20261210230000 antes de su despliegue compartido. Las pruebas de estadísticas y permisos HTTP usan ahora la confirmación automática, sin una reserva previa del cliente. Los flujos de incidentes de FIND-31 se conservan.

### Evidencia local de la corrección

Entorno descartable: Supabase CLI 3.5.0, Docker cliente/servidor 29.5.3 y PostgreSQL 17.12. Reconstrucción completa desde las 16 migraciones y `seed.sql`; ningún cambio en findit-dev.

| Comprobación | Resultado observado |
|---|---|
| RED · reserva independiente sobre el código anterior | `find32_guards.sql` terminó con código 3: se aceptaba una reserva sin confirmación |
| Reproducción de roles invertidos | La función original de HEAD aceptó entregar como reclamante un `FOUND` del autor; se demostró dentro de una transacción revertida |
| GREEN · `find32_guards.sql` | Código 0: `FOUND` y `LOST`, ambos órdenes, roles invertidos incluso bajo el ejecutor, reservas externas denegadas, acción inválida/nula, tercero, suspendido y reporte oculto. Cada rechazo compara íntegramente reportes, reservas y confirmaciones antes/después |
| `find32_concurrency.mjs` | Código 0: cuatro escenarios sobre la RPC pública automática, dos primeras confirmaciones simultáneas en el mismo chat y dos chats compitiendo, para ambos tipos. Solo queda una reserva; reintentar conserva la fecha |
| Regresiones SQL | Código 0 en `find32.sql`, `integrity.sql`, `findit_statistics.sql`, `findit_auth.sql` y `findit_admin_users.sql` |
| `permissions.mjs` | Código 0: Auth, ACL y Storage; también seis reportes de incidente simultáneos producen un caso, recarga, evidencia pendiente/privada, renuncia, resolución y duplicados históricos de FIND-31 |
| Playwright FIND-32 | `1 passed (10.1s)`: entrega en escritorio y recepción en móvil simulado, con recarga y dos sesiones locales |
| Node, lint y build | 96/96 pruebas; lint y build con código 0. Build mantiene el aviso de un chunk mayor de 500 kB |

La prueba adicional `findit_profile_security.sql` falla al crear correos aleatorios fuera de la lista de registro autorizada (`Registration email is not authorized`); no llega a las operaciones de devolución. Ese archivo y el aprovisionamiento no se modificaron en esta corrección.

Para reproducir, ejecutar las pruebas SQL con `psql -X -v ON_ERROR_STOP=1` sobre una base local con seed limpio, antes de las pruebas HTTP que agregan cuentas y reportes. Ejecutar `node supabase/tests/find32_concurrency.mjs <contenedor-local>`: crea sus propios reportes ficticios y los retira al terminar cada caso. Las variables de Auth para permisos y navegador deben proceder exclusivamente de esa pila local; no registrar sus valores en la evidencia.

## Segunda revisión de Nilda · PR #27

`findit_confirm_delivery` también queda restringida al ejecutor interno: se retira `EXECUTE` de `PUBLIC`, `anon`, `authenticated` y `service_role`. Los clientes solo confirman mediante `findit_confirm_delivery_auto`, que valida los roles canónicos antes de utilizar una reserva. La prueba HTTP verifica que el receptor no puede usar la RPC anterior incluso cuando ya existe una reserva válida.

La migración aún no desplegada trata los datos anteriores de forma conservadora. Para reportes `PUBLISHED`, libera las reservas sin confirmaciones, con roles invertidos o con una confirmación atribuida al actor incorrecto. Antes de liberarlas conserva las filas completas de reserva y confirmaciones, incluidas sus fechas, en `findit_private.find32_legacy_delivery_archive`. La tabla no tiene permisos para roles de API y pertenece a un esquema no expuesto por PostgREST. Los reportes y sus fechas no se modifican. Una conversación puede entonces iniciar una devolución válida.

Las reservas parciales válidas se conservan íntegramente, tanto si la primera acción fue entrega como recepción. Los reportes `RECOVERED` conservan reserva, confirmaciones y fechas, incluso si los roles históricos están invertidos: no se reabre una devolución completada ni se inventan confirmantes. Ese caso requiere revisión humana si debe corregirse. La RPC automática rechaza roles incompatibles y la anterior ya no permite eludir esa validación.

El corte usa `ACCESS EXCLUSIVE` sobre reportes, reservas y confirmaciones dentro de la misma transacción que archiva y revoca permisos. Espera las operaciones previas y bloquea nuevas operaciones durante el corte; debe coordinarse una ventana breve de mantenimiento al desplegar, porque también bloquea lecturas de estas tablas. No se aplicó en ningún entorno compartido.

### Verificación de la segunda corrección

Base descartable con configuración en `/private/tmp/find32-review27`, contenedor `supabase_db_find32-local-cesar`.

| Comprobación | Resultado observado |
|---|---|
| RED · `find32_guards.sql` con migración anterior | Código 3: `RPC antigua ejecutable por clientes` |
| Upgrade desde 20261210180000 con seed y `find32_upgrade.sql` | Código 0; 14 fixtures: `FOUND` y `LOST`, cada uno con reserva vacía, invertida, confirmante incorrecto, parcial entrega, parcial recepción, completa válida y completa invertida |
| Preservación en upgrade | Seis reservas abiertas inválidas archivadas íntegramente y liberadas; ocho parciales/completas preservadas. Las dos parciales de cada tipo completan por RPC con primera fecha intacta; reintentos conservan recuperación. Las completas mantienen el snapshot completo |
| `find32_guards.sql`, `find32.sql`, `integrity.sql`, `findit_statistics.sql`, `findit_auth.sql`, `findit_admin_users.sql` | Código 0 cada una, tras reconstrucción limpia de las 16 migraciones |
| `find32_concurrency.mjs supabase_db_find32-local-cesar` | Código 0, cuatro escenarios: primeras confirmaciones simultáneas y chats competidores en `FOUND`/`LOST`; recuperación única y reintentos sin cambiar fecha |
| `permissions.mjs supabase_db_find32-local-cesar` con Auth y Storage locales | Código 0; ACL general actualizada para ambas RPC internas, acceso HTTP permitido por RPC automática y denegado por la anterior, regresión de incidentes FIND-31 conservada |
| `node --test` | Código 0; 96 pruebas |
| `git diff --check` | Código 0 |

El primer intento HTTP terminó con código 1 por Storage ausente (HTTP 503). Se reinició exclusivamente la pila local incluyendo Storage y se repitió la suite completa: código 0. No se modificó el frontend; las capturas y el resultado Playwright de la primera revisión no se presentan como una ejecución nueva.

Reproducción del upgrade: `supabase db reset --workdir /private/tmp/find32-review27 --version 20261210180000`, seguido de `psql <URL-de-la-base-local> -X -v ON_ERROR_STOP=1 -f supabase/tests/find32_upgrade.sql`. El script incluye la migración desde su ruta relativa y deja fixtures deliberadamente: usar solo una base descartable y reconstruirla antes de la suite de estadísticas. Para la instalación limpia, copiar la migración corregida al directorio de configuración local y ejecutar `supabase db reset --workdir /private/tmp/find32-review27` antes de las pruebas SQL. Las claves de las pruebas HTTP deben provenir exclusivamente de esa pila local.
