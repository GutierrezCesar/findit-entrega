# Auditoría de implementación de FIND-26

**Revisión:** 9 de diciembre de 2026
**Rama:** `codex/FIND-26-registro-login-logout`
**Alcance:** revisión local de autenticación, provisión de perfiles, RLS, pruebas y decisiones pendientes. No se consultó ni modificó Supabase remoto.

## Resumen

El flujo de registro y autenticación de FIND-26 está implementado para la demo local y cuenta con migraciones, pruebas unitarias, E2E y verificaciones directas contra Supabase local. Esto no equivale a aprobación formal de las decisiones abiertas de FIND-12 ni confirma el estado de la configuración remota.

## Hallazgos originales

La auditoría inicial encontró que el login y parte de la restauración de sesión existían, pero no había un flujo completo de registro ni provisión automática y protegida de perfiles. También detectó decisiones de FIND-12 pendientes, en particular el dominio institucional, el significado del código de estudiante, la confirmación de correo y el alta administrativa. Los comentarios revisados eran propuestas para discusión, no las cuatro conformidades ni un acta firmada. Jira y Figma no se verificaron directamente.

## Cambios implementados

| Área | Estado comprobado en el repositorio |
|---|---|
| Cliente Supabase | Se reutiliza el cliente compartido y memoizado de `src/lib/supabaseClient.js`; no se crea otro cliente en los componentes de autenticación. |
| Registro | `registrarEstudiante` valida dominio, código de nueve dígitos y nombre; envía solo `full_name`, `student_code` y la marca de registro. Los errores se traducen a mensajes controlados. |
| Perfil | El trigger de `auth.users` valida también en servidor y crea un perfil `STUDENT/PENDING_EMAIL`. La confirmación cambia a `ACTIVE` solo desde ese estado pendiente. |
| Unicidad | El trigger serializa altas del mismo código y la migración `20261209000200` añade una restricción `UNIQUE` en la base de datos. La restricción cubre escrituras directas y concurrencia, no solo el formulario. |
| Sesión y rutas | `useSesion` restaura la sesión, consulta el estado propio y deja bloqueado el acceso cuando no es `ACTIVE` o no se puede verificar. El logout usa el cliente compartido. |
| Seguridad | RLS y permisos limitan la lectura del perfil propio a columnas permitidas. El cliente no recibe permisos para insertar perfiles ni actualizar rol o estado. Las funciones privilegiadas fijan `search_path` y tienen permisos acotados. |

## Manejo del conflicto concurrente

En la prueba local anterior, dos registros con el mismo código devolvieron `[500, 200]`: uno fue aceptado y otro rechazado, quedando un solo usuario y perfil. El cliente ya convierte cualquier error inesperado de Auth en un mensaje genérico, sin presentar detalles de base de datos. Se agregó una prueba E2E que simula la respuesta interna 500 para fijar este comportamiento; no se cambia el contrato de negocio ni se intenta traducir un error interno a una causa específica no confirmada.

## Pruebas y evidencia

| Validación | Evidencia disponible |
|---|---|
| Registro secuencial y concurrente | En Supabase local se rechazó el código duplicado; la carrera dejó un único ganador. |
| Restricción estructural | `supabase/tests/findit_profile_security.sql` pasó localmente; se observó el fallo de la inserción duplicada antes de aplicar la nueva restricción y su rechazo después. |
| Confirmación de correo | Mailpit local entregó el enlace; el perfil cambió de `PENDING_EMAIL` a `ACTIVE` y el login posterior funcionó. |
| Suspensión | Se cambió el estado de una cuenta ficticia localmente; los permisos backend/RLS para operaciones protegidas se denegaron. La ruta restringida se observó después de recargar. El código no muestra una revalidación periódica explícita para una sesión que ya está activa; ver el riesgo abajo. |
| REST/RLS | Con clave pública local y JWT de estudiante, las mutaciones protegidas dieron 403; consultas no autorizadas dieron filas vacías o 403, y el perfil conservó sus valores. |
| `npm run lint` | PASS. |
| `npm run build` | PASS; advertencia no bloqueante: bundle JavaScript de 521.72 kB, superior al umbral de 500 kB. |
| `npm run test:find26` | PASS: 7 pruebas unitarias y 13 E2E. La prueba E2E agregada simula el error 500 de Auth y comprueba que la UI muestre un mensaje genérico sin exponer el error interno. |
| `git diff --check` | PASS, sin errores de whitespace. |

Las pruebas SQL usan identidades ficticias y deben correrse solo con Supabase local. La suite E2E usa un servidor y respuestas simuladas; no sustituye las pruebas de integración Auth/RLS. La suite E2E se ejecutó con el script del proyecto; no se hizo `db push` ni una operación remota.

## Decisiones de negocio aún pendientes

La configuración solicitada por FIND-26 —Instituto FindIt, sede Lima Centro y dominio demo `alumnos.findit.test`— se implementó como alcance de demostración. No se presenta como aprobación formal de FIND-12 ni como lista de dominios de producción.

Siguen sin evidencia formal de aprobación:

1. Lista de dominios institucionales válidos y responsable de mantenerla.
2. Fuente para verificar matrícula/identidad. El código garantiza formato y unicidad, no que la persona esté matriculada.
3. Política definitiva de confirmación, URL de retorno y estados de acceso.
4. Responsable y procedimiento autorizado para asignar el primer rol `ADMIN` fuera del cliente.
5. Flujo y autoridad para suspender/reactivar cuentas.
6. Acta y conformidades individuales requeridas por FIND-12.

Los valores de demo exigidos por la tarjeta permiten probar el flujo, pero no cierran esos acuerdos para producción.

## Limitaciones y riesgos restantes

- **Frescura del estado en una sesión activa:** `useSesion` verifica `access_status` al restaurar o recibir un evento de Auth, pero no se observa una revalidación periódica explícita de ese estado. Las operaciones backend/RLS siguen bloqueando cuentas no activas, pero la vista privada podría permanecer montada hasta que la sesión se actualice o se recargue. Definir una latencia aceptable y el mecanismo de actualización (por ejemplo, consulta periódica/foco o notificación) es una decisión de comportamiento/arquitectura que no debe inventarse en esta revisión.
- La migración de unicidad se comprobó en local; no se ejecutó en remoto. Antes de otro entorno debe verificarse que no haya códigos duplicados preexistentes.
- No existe integración con un padrón institucional; formato y unicidad no prueban matrícula.
- La compilación conserva una advertencia por un bundle JavaScript superior a 500 kB.
- No se verificaron SMTP, URLs permitidas, confirmación de correo ni políticas en Supabase remoto.

## Veredicto

La implementación local puede someterse a revisión de código, pero esta auditoría **no declara FIND-26 cerrado para producción ni aprueba decisiones de FIND-12**. Antes de considerar listo el cierre de la protección de cuentas suspendidas, el equipo debe acordar cómo y con qué latencia una sesión activa revalida el estado para desmontar la ruta privada; el backend/RLS ya constituye la barrera de autorización.
