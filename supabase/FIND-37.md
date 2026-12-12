# FIND-37 · Contrato administrativo

La migración `20261207000600_find_37_admin_queries.sql` se aplica después de las cinco migraciones de FIND-22 y FIND-23. Las consultas requieren una sesión autenticada y un perfil vigente con `role = 'ADMIN'` y `access_status = 'ACTIVE'`. Reutilizan el rol ejecutor y las políticas de FIND-23. El único permiso adicional sobre tablas es lectura de `profiles.full_name` para el ejecutor. La Data API no recibe permisos nuevos de lectura directa sobre las tablas.

| RPC | Parámetros | Resultado |
| --- | --- | --- |
| `findit_admin_search_students` | `p_query text` opcional (vacío), `p_limit integer` (25), `p_offset integer` (0) | Filas `id`, `full_name`, `access_status` de estudiantes. Incluye cuentas suspendidas. Busca una subcadena literal del nombre sin distinguir mayúsculas y ordena por nombre e ID. |
| `findit_admin_student_profile` | `p_student uuid` | La misma proyección del registro para una cuenta de estudiante. Devuelve cero filas si el perfil no existe o no es estudiante. |
| `findit_admin_student_incidents` | `p_student uuid`, `p_limit integer` (25), `p_offset integer` (0) | Filas `id`, `description`, `evidence_path`, `created_at`, `resolved_at` y `resolution`, ordenadas de más reciente a más antigua, con desempate por ID. Incluye incidentes de mensaje cuyo remitente reportado es el estudiante, según el mismo vínculo de la RPC de suspensión. |
| `findit_suspend_reported_student` (FIND-23) | `p_incident uuid` | Suspende al remitente del mensaje reportado. Devuelve `void`. Volver a consultar la ficha o el registro para mostrar el estado efectivo. |

Las consultas devuelven cero filas cuando no hay resultados. La sesión autenticada sin permisos recibe `42501`. La paginación admite un límite de 1 a 100 y un desplazamiento no negativo. Un valor inválido devuelve `22023` al comité. La clave de búsqueda se trata como texto literal. Los resultados excluyen correo, código estudiantil, rol, identificadores de conversación o mensaje y contenido del chat. `evidence_path` es una referencia de Storage privado y se consulta con los permisos de FIND-23. Los reportes técnicos y los incidentes sin mensaje asociado quedan fuera de la consulta por estudiante porque carecen del vínculo que utiliza la suspensión.

## Integración con la sesión real

La ruta administrativa reutiliza `clienteConfigurado` de FIND-27 y el ciclo compartido de sesión. Antes de mostrar el registro consulta `findit_admin_search_students` con límite 1 para validar `ADMIN` y `ACTIVE` en el servidor. Cada RPC y la función Edge vuelven a verificar esos permisos. El adaptador vincula cada petición al usuario que abrió la vista y rechaza una cuenta distinta. Cerrar sesión usa Auth. El adaptador ficticio se conserva en el arnés de pruebas. La bandeja de FIND-31 conserva su propio punto de acceso.

Cuando se integre [FIND-25](https://nildajob01.atlassian.net/browse/FIND-25), mantener un único punto de inicialización y pasar ese cliente a ambos adaptadores. [FIND-26](https://nildajob01.atlassian.net/browse/FIND-26) puede reutilizar el ciclo de sesión y sigue siendo responsable del registro y de la pantalla de retorno para completar el cambio de contraseña. FIND-37 solicita el correo desde la ficha.

### Recuperación por correo

`findit-admin-recovery` recibe un POST con el JWT de la sesión y `{ "id": "<uuid del estudiante>" }`. Verifica el JWT con Auth y llama a la RPC de ficha con el mismo JWT para comprobar `ADMIN`, `ACTIVE` y que el destinatario sea estudiante. Solo entonces consulta el correo en Auth Admin y solicita el envío con Auth. Devuelve un acuse `202`, sin correo ni enlace. Una sesión inválida recibe `401`, una cuenta sin permisos `403`, un destinatario no disponible `404` y un fallo de servicio `503`. La operación no escribe en `profiles`. El cambio de contraseña debe completarse en la pantalla de retorno con la sesión de recuperación de Auth y `updateUser({ password })`, sin modificar el perfil ni otorgar acceso a cuentas suspendidas.

Antes de habilitar la acción real, confirmar la sexta migración en `findit-dev`, el transporte de correo de Auth y la URL de retorno exacta permitida en Auth. Configurar en el servidor `FINDIT_ADMIN_ORIGIN` (origen web permitido) y `FINDIT_RECOVERY_REDIRECT_URL` (URL completa de la pantalla de retorno). La función utiliza `SUPABASE_URL`, `SUPABASE_ANON_KEY` o `FINDIT_SUPABASE_PUBLISHABLE_KEY`, y `SUPABASE_SERVICE_ROLE_KEY` exclusivamente en el servidor. La pantalla de FIND-42 recibe el retorno en `<origen>/?recovery=1`; configurar esa URL exacta en la función y en la lista permitida de Auth. [Detalles del flujo y pruebas](../docs/frontend.md#find-42--restablecimiento-desde-el-correo-del-comité). La asignación de roles y la reactivación siguen pendientes de aprobación.

La función conserva el `429` de [los límites de Auth](https://supabase.com/docs/guides/auth/rate-limits) y no reintenta el envío. Auth aplica una espera por destinatario y límites compartidos de envío. Antes de habilitar la acción, comprobar los límites configurados en el proyecto y verificar en local que repetir la solicitud para el mismo destinatario dentro de la ventana devuelve `429` y no genera un segundo correo.

## Pruebas locales

En una instancia desechable, seguir la [guía local](README.md), aplicar las seis migraciones, cargar el seed con `supabase db reset --local` y verificar el historial con `supabase migration list --local`. Usar el nombre del contenedor de esa instancia en `$FindItTestContainer`.

```powershell
Get-Content -Raw -Encoding utf8 supabase/tests/findit_admin_users.sql |
  docker exec -i $FindItTestContainer psql -X -v ON_ERROR_STOP=1 -U postgres -d postgres
```

La prueba SQL revierte sus cambios. Usa roles de base de datos y claims ficticios para comprobar acceso del comité, denegación a estudiantes activos y suspendidos y a un administrador suspendido, alcance por remitente, suspensión y ausencia de acceso al chat. También revisa permisos efectivos sobre funciones y columnas. Además, probar las RPC por la API local con sesiones Auth reales de esos roles y una petición anónima. Ninguna de estas pruebas requiere un proyecto remoto.

```powershell
node --test src/features/usuarios/adaptador-supabase.test.js supabase/tests/recovery.test.js
.\node_modules\.bin\playwright.cmd test --config tests/usuarios/integracion.config.mjs
supabase functions serve findit-admin-recovery --env-file <archivo-local-no-versionado>
```

Las pruebas Node simulan el cliente y Auth. Para validar el envío real en local, crear cuentas ficticias con inicio de sesión y perfiles del comité y del estudiante, configurar el origen y la URL de retorno locales y probar con JWT reales. Comprobar que una cuenta no autorizada no genera correo. Con comité activo, solicitar la recuperación de un estudiante suspendido, abrir el enlace en la bandeja de correo local, cambiar la contraseña y verificar que el estado sigue en `SUSPENDED` y que las operaciones de estudiante continúan denegadas.

La suite de navegador intercepta Auth, RPC y Functions. Comprueba la ruta directa con la sesión ficticia antigua, el rechazo del servidor y el recorrido del comité hasta cerrar sesión, sin enviar correo ni escribir en Supabase. Puedes usar Edge instalado con `$env:FINDIT_TEST_BROWSER_CHANNEL = 'msedge'` antes de ejecutar Playwright. La comprobación de extremo a extremo de la pantalla conectada requiere un Supabase local con las seis migraciones y la función servida localmente.
