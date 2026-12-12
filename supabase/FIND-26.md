# FIND-26: registro, autenticación y roles

## Política funcional vigente

La fuente de verdad es FIND-12 #21 en `docs/business-rules.md`, `docs/requirements.md` y `docs/decisions.md`: la demo habilita individualmente el correo personal de cada participante; compartir proveedor/dominio no concede autorización. El usuario confirma ese correo antes de iniciar sesión. Cada registro público crea un perfil `STUDENT` en `PENDING_EMAIL`, con código institucional único de exactamente nueve dígitos. El código demuestra formato y unicidad, no matrícula ni identidad.

El procedimiento técnico de creación/asignación de cuentas administrativas no está definido en FIND-12. El proyecto ofrece login y operación administrativa para perfiles `ADMIN` ya existentes; no se incorpora una API ni excepción de registro para crear administradores. La decisión vigente indica que una persona designada asigna el rol. Su mecanismo operativo queda pendiente de definición funcional/operativa.

## Implementación

- `findit_private.registration_email_allowlist` mantiene las direcciones completas normalizadas. La lista se carga individualmente por una persona operadora con privilegios de base de datos, desde SQL Editor de Supabase o mediante una migración revisada. No se incluyen correos reales ni listas en frontend/Vite. La tabla conserva RLS y no otorga permisos de lectura/escritura a los roles de cliente.
- La migración `20261209000300_find_26_email_allowlist.sql` crea la allowlist privada e instala desde la primera aplicación la validación estricta de la dirección completa normalizada; no consulta metadatos de autorización ni restringe el dominio. `20261209000400_find_26_strict_email_allowlist_and_profile_role.sql` se conserva como migración forward-only: reemplaza esa función en bases que ya registraron la versión anterior de 003 y añade el RPC de perfil.
- El trigger existente sigue dentro de la transacción de Auth. Cualquier excepción revierte el alta completa de `auth.users` y la creación de perfil.
- El registro web normaliza el correo para enviarlo a Auth, valida formato y código por UX, pero no decide autorización. La respuesta del backend no expone el detalle de SQL.
- La migración añade `findit_current_profile()`, RPC de solo lectura que devuelve únicamente rol y estado del perfil de `auth.uid()`. La app consulta este perfil confiable; no usa `user_metadata.role` ni JWT metadata para roles.
- Las rutas de estudiante requieren perfil activo `STUDENT`. Un `ADMIN` autenticado en ruta estudiantil se redirige al panel admin, que vuelve a verificar permisos en las funciones/RLS existentes. El panel administrativo no permite operar a estudiantes. Las funciones protegidas y políticas RLS existentes siguen siendo autoridad de backend.
- La confirmación Auth sigue activando únicamente perfiles `STUDENT/PENDING_EMAIL`; la autenticación de Supabase requiere confirmar correo en la configuración local. Las rutas privadas no se montan para estados no activos o no verificables.

## Gestión y límites de configuración

Después de aplicar la migración local/entorno, una persona operadora incorpora cada dirección individualmente con `insert into findit_private.registration_email_allowlist (email) values (lower(btrim('<correo personal aprobado>')));`. No cargar direcciones de equipo reales en control de versiones ni usar credenciales de `service_role` desde el navegador. No se permite el registro hasta cargar la allowlist para el entorno. El antiguo RPC de dominio institucional queda sin uso en el registro; se conserva para no romper contratos existentes no relacionados. No consultar ni cambiar ningún proyecto remoto sin autorización separada.

## Evidencia y casos de prueba

Usar solo valores ficticios con dominios reservados `.invalid` y UUID aleatorios. Ejecutar `npm run test:find26` para las pruebas Node y Playwright simuladas. Las pruebas SQL y HTTP requieren una instancia Supabase local descartable; nunca ejecutar reset, seed ni el harness de permisos sobre la base local persistente.

| Caso | Datos ficticios | Esperado | Obtenido |
|---|---|---|---|
| Correo personal autorizado | `authorized@example.invalid` | Perfil estudiante pendiente | PASS: trigger local creó perfil `STUDENT/PENDING_EMAIL`. |
| Otro del mismo proveedor no autorizado | `second@example.invalid` | Rechazo y rollback de Auth/perfil | PASS: inserción directa a `auth.users` recibió `23514`; no persistieron Auth ni perfil. |
| Normalización y marca falsa | `  NORMALIZED@SAMPLE.INVALID  `, `findit_registration=false` | Aceptar por allowlist normalizada; perfil `STUDENT/PENDING_EMAIL` | PASS: trigger local aceptó correo normalizado y marker falso. |
| Sin marca y correo no autorizado | `unlisted@else.invalid`, sin `findit_registration` | Rechazo, sin filas Auth/perfil | PASS: trigger local rechazó y la transacción no dejó filas. |
| Código inválido/duplicado | `bad-code@else.invalid`, `duplicate@example.invalid` | Rechazo, sin perfil parcial | PASS: trigger rechazó código mal formado y duplicado (SQL local). |
| Cliente intenta elevar rol | `role=ADMIN`, `access_status=ACTIVE` en user metadata | Perfil siempre estudiante y pendiente | PASS: perfil fue `STUDENT/PENDING_EMAIL`; la prueba confirma que clientes no pueden SELECT/UPDATE `profiles.role`. |
| Confirmación y RPC de perfil | UUID ficticio, luego `email_confirmed_at` | Estado pasa a ACTIVE y RPC devuelve `STUDENT/ACTIVE` | PASS: aserciones SQL locales pasaron. |
| Seed con trigger estricto | Cuatro direcciones `.invalid`, códigos ficticios | Un perfil por usuario, estudiantes confirmados activos y fixture ADMIN privilegiado | Pendiente: no se ejecutó reconstrucción limpia; Docker no pudo extraer imágenes por error de filesystem de solo lectura. |
| Login y navegación por rol | Fixtures Playwright: perfiles `STUDENT` y `ADMIN` | Redirección y bloqueo de rutas incompatibles | PASS: 20/20 E2E simulados; incluye ruta estudiantil/admin directa, no sesión y logout. |
| Manipulación de metadata de rol | `user_metadata.role=ADMIN`, perfil `STUDENT` | Mantener vista/permisos de estudiante | PASS: E2E mantuvo home estudiante. |
| Operaciones directas no autorizadas | Roles sin permiso contra RPC/tablas protegidas | Denegación backend por RLS/permisos | Suite `supabase/tests/permissions.mjs` no ejecutada: faltan `FINDIT_TEST_PUBLIC_KEY` y `FINDIT_TEST_AUTH_ADMIN_KEY` en entorno; no se leyeron secretos. El SQL comprobó permisos de rol de perfil. |
| Fuente de 003 y seed | Migración 003, migración 004, `seed.sql` | Estricta desde primera instalación, RPC forward-only, seed válido sin perfiles duplicados | PASS: 4/4 comprobaciones estáticas Node. La reconstrucción limpia y los tests SQL/HTTP siguen pendientes por indisponibilidad de Docker aislado y claves locales ausentes. |

El harness `supabase/tests/permissions.mjs` crea correos `.invalid` explícitamente permitidos, usa códigos ficticios de nueve dígitos, confirma los usuarios mediante el trigger de Auth y cambia roles/estado únicamente con SQL privilegiado de prueba. También comprueba el rechazo por HTTP de direcciones no permitidas con la marca ausente o falsa y que no queden Auth/perfiles parciales. Esto no es una función de creación administrativa de la aplicación ni una excepción en el trigger.

El seed inserta primero sus cuatro correos ficticios en la allowlist, luego crea Auth users con nombre/código válidos, confirma sus correos para que el trigger active sus perfiles y actualiza los perfiles ya creados. No inserta perfiles duplicados. El perfil ADMIN se asigna solo dentro del SQL privilegiado de seed local; el registro público no ofrece ese mecanismo.

Comandos y resultados de esta corrección: `npm run test:find26` pasó (9/9 pruebas Node, incluidas 4 de migraciones/seed, y 20/20 Playwright simuladas); ESLint sobre los archivos FIND-26, `node --check supabase/tests/permissions.mjs` y `git diff --check` pasaron. `supabase migration list --local` (solo lectura) confirmó 003 registrada y 004 pendiente, aunque el catálogo local ya contiene la función estricta y el RPC de 004. La CLI del proyecto está disponible en `node_modules/.bin/supabase.cmd`; una nota anterior que decía lo contrario era incorrecta. La suite HTTP `supabase/tests/permissions.mjs` no se ejecutó porque faltan `FINDIT_TEST_PUBLIC_KEY` y `FINDIT_TEST_AUTH_ADMIN_KEY`. No se completó la reconstrucción aislada: Docker falló al extraer imágenes por `read-only file system`. No se ejecutaron escrituras, reset ni migraciones sobre la base original.

Para completar la evidencia pendiente, usar un checkout descartable con `project_id` y puertos propios, ejecutar `supabase start`, `supabase db reset --local` y `supabase migration list --local`, y comprobar que seed y versiones 003/004 terminan correctamente. Después ejecutar `findit_auth.sql` con el patrón `Get-Content -Raw -Encoding utf8 supabase/tests/findit_auth.sql | docker exec -i $FindItTestContainer psql -X -v ON_ERROR_STOP=1 -U postgres -d postgres` y `node supabase/tests/permissions.mjs $FindItTestContainer`. Configurar las claves requeridas a partir del estado local sin imprimirlas ni guardarlas. Estos pasos no deben ejecutarse en la base local persistente.

No afirmar evidencia de configuración SMTP, URL de retorno o allowlist en Supabase remoto. Estas deben verificarse por ambiente con cuentas ficticias; no se ejecutaron migraciones remotas.

## Historial local

La fuente de 003 se ajustó en esta rama para que una reconstrucción limpia aplique la regla estricta desde el inicio. La base local actual ya tiene registrada la versión anterior de 003: modificar el archivo no reescribe esa base. 004 se conserva sin modificar para actualizar instalaciones que ya registraron la definición anterior de 003. El ledger no se corrige manualmente. En el estado observado, la CLI local reporta 004 pendiente aunque el catálogo ya contiene sus objetos; aplicar oficialmente la migración pendiente sigue pendiente. La prueba SQL `supabase/tests/findit_auth.sql` es transaccional (`ROLLBACK`) y debe ejecutarse solo en una instancia local descartable. El procedimiento de creación/asignación administrativa permanece pendiente de definición operativa; no se agregó una vía administrativa pública.
