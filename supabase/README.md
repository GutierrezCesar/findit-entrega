# FIND-22: reconstrucción y pruebas locales

Las migraciones de `migrations/` crean las tablas, habilitan RLS y exponen operaciones limitadas a clientes autenticados. La reserva toma el bloqueo del aviso antes de decidir qué conversación puede continuar. La cancelación y reasignación de reservas quedan pendientes. Los estados de incidente se mantienen como texto obligatorio hasta que el equipo acuerde su vocabulario.

FIND-23 añade las políticas RLS, permisos de columnas y puntos de acceso de cliente. FIND-28 amplía `findit_catalog` con estado y nombre público y permite leer por ID solo reportes visibles y publicados. El correo, el código y el historial siguen privados; las conversaciones y sus mensajes solo se leen por participantes. El esquema preserva la integridad de sus referencias desde FIND-22.

## Reconstrucción en Windows

Usar un checkout local de prueba y un runtime de contenedores local compatible con Docker. Registrar `supabase --version`, `docker version` y la versión del esquema aplicado. Si la CLI se ejecuta mediante npm, usar la misma versión explícita en todos los comandos mediante `npx.cmd supabase@<versión>`.

Desde la raíz del repositorio, iniciar la configuración local con `supabase init` si aún no existe. El archivo de configuración generado debe quedar en el checkout de prueba. Verificar que la configuración de seed generada incluye `supabase/seed.sql`. Ejecutar lo siguiente solo sobre el entorno local descartable.

```powershell
supabase start
supabase db reset --local
supabase migration list --local
docker ps --filter "name=supabase_db_" --format "{{.Names}}"
```

El reset reconstruye la base local y carga los datos ficticios después del esquema. La lista debe incluir `20261207000100`–`20261207000700`, `20261208000100` y `20261210000100`. El seed usa dominios reservados para ejemplos, UUID fijos y cuentas sin contraseña. Las pruebas internas usan la identidad ficticia mediante un claim de sesión bajo el propietario local. Esto permite probar la lógica interna con el acceso de cliente todavía cerrado.

Asignar a `$FindItTestContainer` el nombre exacto del contenedor local de este checkout, obtenido con `docker ps`. Revisar también que el contexto de Docker sea local antes de ejecutar las pruebas.

```powershell
Get-Content -Raw -Encoding utf8 supabase/tests/integrity.sql |
  docker exec -i $FindItTestContainer psql -X -v ON_ERROR_STOP=1 -U postgres -d postgres
node supabase/tests/concurrency.mjs $FindItTestContainer
```

Cada comando debe terminar con código `0`. La prueba de integridad revierte sus propios cambios. La de concurrencia usa dos procesos independientes y modifica E1 en la base local. Para repetirla o recuperar los resultados iniciales del conjunto, volver a ejecutar `supabase db reset --local` en el mismo entorno descartable.

## Comprobaciones

Validaciones estáticas de esta entrega: sintaxis del script de concurrencia con `node --check` y revisión de espacios del diff con Git.

| Comprobación | Resultado esperado | Estado en esta entrega |
| --- | --- | --- |
| Reconstrucción y versiones | El reset carga el esquema, ambas versiones aparecen en el historial local y el seed recrea las cuentas y avisos. | Pendiente de ejecución local. |
| Integridad y acceso por defecto | Inserción válida y rechazo sin título. FK rechazan chat o mensaje de otra entidad. RLS habilitada y acceso de clientes revocado. | Casos escritos en `tests/integrity.sql`. Pendientes de ejecución en PostgreSQL. |
| Devolución | Cero y una confirmación mantienen el aviso publicado, ambas en cualquier orden lo recuperan y los reintentos conservan la fecha. | Casos escritos en `tests/integrity.sql`. Pendientes de ejecución en PostgreSQL. |
| Concurrencia | Solo un chat reserva E1. Sus confirmaciones concurrentes producen una sola recuperación. | Caso escrito en `tests/concurrency.mjs`. Pendiente de ejecución con dos sesiones locales. |
| Catálogo, detalle directo, chat y Storage por rol | `tests/permissions.mjs` consulta catálogo y detalle como dos cuentas; prueba lectura privada denegada, chat participante y chat ajeno. | Casos incorporados; pendiente ejecutar contra el Supabase local para registrar resultado observado. |

En la revisión del PR, registrar la versión aplicada, el comando y el resultado observado de una inserción válida y otra rechazada. Las correcciones de migraciones aplicadas se versionan en un archivo posterior.

## FIND-28: catálogo y detalle

La RPC existente `findit_catalog` devuelve reportes `PUBLISHED` con `catalog_visible = true`, incluyendo `full_name`, `status` y `photo_path`; no incluye correo, código, UUID del autor ni detalles de reconocimiento. La consulta por ID usa la RPC `findit_report_detail`, que devuelve solo los campos públicos y aplica la misma condición de visibilidad sin conceder `SELECT` directo sobre `reports` ni sobre `user_id`. Una fila privada ajena y una fila inexistente devuelven cero filas.

El contrato aplicado no define categoría. La ubicación se captura como texto libre dentro de la descripción según FIND-12. No agregar filtros, columnas ni valores de categoría/ubicación separada hasta su alineación con FIND-29/T01. Los detalles de imagen siguen sujetos a FIND-30.

## FIND-32: primera confirmación y reserva atómicas

El cliente llama `findit_confirm_delivery_auto(p_report, p_chat, p_type)`. La primera acción válida reserva el chat y guarda su confirmación en una transacción; la segunda recupera el aviso. `findit_reserve_delivery` queda restringida al ejecutor interno y comprueba los roles derivados de `FOUND`/`LOST`. Un cliente no puede reservar sin confirmar ni invertir a quien entrega y recibe.

En una base local desechable recién reconstruida con seed, ejecutar primero:

```sh
docker exec -i <contenedor-local> psql -X -v ON_ERROR_STOP=1 -U postgres -d postgres < supabase/tests/find32_guards.sql
docker exec -i <contenedor-local> psql -X -v ON_ERROR_STOP=1 -U postgres -d postgres < supabase/tests/find32.sql
node supabase/tests/find32_concurrency.mjs <contenedor-local>
```

Los dos scripts SQL revierten sus datos. La concurrencia abre sesiones independientes con rol `authenticated` y llama directamente la RPC automática; comprueba tanto ambas primeras acciones simultáneas del mismo chat como dos chats competidores para `FOUND` y `LOST`. Solo elimina los reportes y relaciones ficticios que crea cada caso. Las pruebas HTTP de `permissions.mjs` usan la misma RPC y conservan los casos de incidentes de FIND-31. Resultados observados en [la evidencia de FIND-32](../docs/find-32-evidencia-devolucion.md#correcciones-de-la-revisión-de-nilda--pr-27).

## FIND-36: preparación segura de cuentas y fixture privado

Las suites que usan Supabase local (`FIND-27` integración y `FIND-32`) preparan sus datos en un `globalSetup` de Playwright, no al importar la configuración. Importar una configuración o listar pruebas con `--list` no crea cuentas, fixtures ni escribe en Supabase.

Variables necesarias en `.env.test.local` (solo nombres; no versionar valores):

- `FINDIT_LOCAL_SUPABASE_URL`
- `FINDIT_LOCAL_SUPABASE_PUBLISHABLE_KEY`
- `FINDIT_LOCAL_TEST_EMAIL_A`
- `FINDIT_LOCAL_TEST_PASSWORD_A`
- `FINDIT_LOCAL_TEST_EMAIL_B`
- `FINDIT_LOCAL_TEST_PASSWORD_B`

Orden recomendado desde la raíz del repositorio, con Supabase local iniciado en este checkout:

```sh
npm run test:find36:preparar
npm run test:find27:integracion
npm run test:find32
npm run test:find27:usabilidad
```

`test:find36:preparar` es idempotente y sirve para diagnóstico manual. Al correr las suites, el `globalSetup` ejecuta automáticamente `find36_cuentas.mjs` para ambas suites y `find36_reporte_privado.mjs` solo para la integración de FIND-27.

Antes de cualquier escritura, los scripts verifican que la API y la base pertenecen a esta instancia local. Rechazan `DOCKER_HOST` y `DOCKER_CONTEXT`, leen el endpoint del contexto activo sin conectarse a él y solo aceptan el socket local de Windows (`npipe`) o Unix (`unix`); SSH, TCP y endpoints ambiguos se rechazan antes de consultar contenedores. Luego fijan ese endpoint para todas las operaciones Docker, comparan proyecto y workdir del checkout, etiquetas de Compose y red compartida, y exigen que cada binding de Kong use el puerto API configurado y una dirección local reconocida (`127.0.0.1`, `::1`, `0.0.0.0` o `::`). Se comprueba el acceso de la API por la URL loopback configurada y no se permiten puertos distintos ni direcciones desconocidas. Si falta algún candidato o una comprobación no coincide, la preparación se detiene antes de escribir en Auth, la allowlist o `public.reports`. Un binding wildcard (`0.0.0.0`/`::`) puede exponer el puerto a la red local; para una restricción de red más fuerte, configura el entorno local con bindings loopback antes de iniciar Supabase.

El fixture privado se crea en una única transacción con `catalog_visible = false` desde el `INSERT`, bajo un advisory lock por dueño. Su identidad exige dueño, tipo, título y descripción exactos; reutiliza el fixture correcto, no crea duplicados, no modifica avisos recuperados ni reportes ajenos y no deja datos visibles si algo falla. No cambia políticas RLS, migraciones ni reglas de negocio.
