# Modelo de datos de FindIt

Propuesta de [FIND-21](https://nildajob01.atlassian.net/browse/FIND-21) para PostgreSQL en Supabase, basada en los [requisitos](requirements.md) y las [reglas de negocio](business-rules.md). [FIND-22](https://nildajob01.atlassian.net/browse/FIND-22) versionará el esquema y [FIND-23](https://nildajob01.atlassian.net/browse/FIND-23) implementará y probará los permisos. El [contrato de datos](data-contract.md) se alineará con [FIND-15](https://nildajob01.atlassian.net/browse/FIND-15).

## Tablas, claves y restricciones

Los UUID son identificadores de Auth o generados por la base según la entidad. Las fechas de eventos se guardan como `timestamptz` y la fecha que declara el estudiante como `date`. Los campos son obligatorios salvo donde se indica que admiten nulo. Las FK preservan el historial mediante restricciones de borrado. La retención y el borrado requieren acuerdo.

| Tabla | PK y campos | FK y restricciones |
| --- | --- | --- |
| `auth.users` | `id uuid` PK, identidad y correo gestionados por Supabase Auth | Los perfiles se vinculan al ID de Auth. Supabase Auth administra contraseñas y recuperación por correo. |
| `profiles` | `id uuid` PK, `full_name text`, `student_code text` nulo para cuentas administrativas, `role text`, `access_status text`, `created_at timestamptz` | `id` → `auth.users.id`. Nombre no vacío. Un estudiante requiere código no vacío. Roles propuestos `STUDENT` y `ADMIN`. Acceso `ACTIVE` o `SUSPENDED`. El alta estudiantil asigna `STUDENT` y el estado inicial habilitado según la política de acceso. |
| `reports` | `id uuid` PK, `user_id uuid`, `report_type text`, `title text`, `public_description text`, `incident_date date`, `status text`, `catalog_visible boolean`, `photo_path text` nulo, `created_at timestamptz`, `updated_at timestamptz`, `recovered_at timestamptz` nulo | `user_id` → `profiles.id`. Tipo `LOST` o `FOUND`, título y descripción no vacíos, estado inicial `PUBLISHED`. `recovered_at` existe exactamente cuando el estado es `RECOVERED`. El autor se toma de la sesión y queda fijo. La visibilidad se controla aparte del estado de devolución. Una ruta de foto por aviso, única si existe. |
| `conversations` | `id uuid` PK, `report_id uuid`, `claimant_id uuid`, `created_at timestamptz` | `report_id` → `reports.id`, `claimant_id` → `profiles.id`. Participan el autor del aviso y quien inicia el chat, que deben ser distintos. `UNIQUE (report_id, claimant_id)` y `UNIQUE (id, report_id)`. |
| `messages` | `id uuid` PK, `conversation_id uuid`, `sender_id uuid`, `content text`, `created_at timestamptz` | FK a `conversations.id` y `profiles.id`. Contenido no vacío. La operación de envío verifica que el remitente de la sesión pertenece a la conversación. `UNIQUE (id, conversation_id)` para enlazar el mensaje reportado con su chat. |
| `deliveries` | `report_id uuid` PK, `conversation_id uuid`, `giver_id uuid`, `receiver_id uuid`, `created_at timestamptz` | `report_id` → `reports.id` y `(conversation_id, report_id)` → `conversations(id, report_id)`. Entregante y receptor son FK a `profiles.id`, distintos, y deben ser exactamente los dos participantes del chat. La PK reserva una sola devolución para todo el aviso. |
| `delivery_confirmations` | PK `(report_id, confirmation_type)`, `report_id uuid`, `confirmation_type text`, `confirmed_by uuid`, `confirmed_at timestamptz` | `report_id` → `deliveries.report_id`, `confirmed_by` → `profiles.id`. Tipo `DELIVERED` o `RECEIVED`. La operación verifica que la identidad de sesión corresponda al entregante o receptor registrado, respectivamente. |
| `incidents` | `id uuid` PK, `reported_by uuid`, `incident_type text`, `conversation_id uuid` nulo, `message_id uuid` nulo, `description text`, `evidence_path text` nulo, `status text`, `created_at timestamptz`, `resolved_by uuid`, `resolved_at timestamptz` y `resolution text` nulos hasta la resolución | Reportante y responsable → `profiles.id`. Conversación → `conversations.id`. Si hay mensaje, `(message_id, conversation_id)` → `messages(id, conversation_id)`. Un incidente de mensaje requiere conversación y reportante participante. El aviso se obtiene de la conversación. El problema técnico lleva un tipo distinto, sin chat ni mensaje. Descripción no vacía. Solo el comité autorizado registra la resolución. |

Las restricciones que comparan filas o dependen de la sesión se validan en operaciones autorizadas de base de datos. Los campos de autor, remitente, confirmante, estado y fechas de transición se obtienen o validan en el servidor. Los índices candidatos cubren catálogo por tipo y visibilidad, historial por autor y fecha, mensajes por conversación y fecha, y estadísticas por fechas de publicación y recuperación. El índice para búsqueda por texto se decidirá con el criterio de coincidencia.

## Publicación y devolución

El formulario guarda tipo, título, fecha y una descripción que incluye el lugar en texto libre. El MVP busca por nombre y tipo en Home. Las coincidencias solo pueden incluir avisos visibles de otras personas y del tipo opuesto. La publicación se guarda primero. Una foto opcional se asocia al mismo aviso, incluso al reintentar una subida fallida. Para la demo se aceptan JPEG o PNG de hasta 5 MiB según RF-04.

La devolución se coordina dentro de un chat. Quien devuelve confirma **Entregado** y quien recibe confirma **Recibido**, aunque quien recibe sea el autor del aviso. El diseño propone reservar la devolución para el chat acordado antes de aceptar su primera confirmación. La reserva y las confirmaciones usan el mismo protocolo:

1. En una transacción, bloquear la fila del aviso antes de leer o modificar su devolución. Validar sesión, acceso, aviso abierto y que las dos personas asignadas son los participantes del chat.
2. Crear o recuperar la reserva con PK `report_id`. Una petición de otra conversación se rechaza aunque haya llegado simultáneamente. Una reserva existente conserva conversación y actores. Una confirmación se valida contra esa reserva y se registra con su PK compuesta. Reintentar la misma confirmación como el mismo actor devuelve el resultado vigente sin agregar otra fila.
3. Con cero o una confirmación el aviso permanece `PUBLISHED`. Al registrar la segunda, actualizar estado y `recovered_at` dentro de la misma transacción, usando la marca de tiempo de esa confirmación. Ambas confirmaciones pueden llegar en cualquier orden. Si el aviso ya se recuperó, solo se admite la lectura del resultado de un reintento válido y no se reserva otra devolución.

El bloqueo serializa las operaciones incluso si las confirmaciones llegan a la vez. La PK de `deliveries` impide reservas múltiples y la PK de confirmaciones evita duplicados por tipo. Las escrituras directas sobre la reserva, las confirmaciones y el estado de recuperación quedan restringidas a la operación autorizada. Reportar o atender un incidente no cambia la devolución.

## Privacidad y edición del perfil

| Datos u operación | Acceso previsto |
| --- | --- |
| Perfil propio | El estudiante autenticado y habilitado puede leer su perfil autorizado. Se propone permitirle editar únicamente `full_name` de su propia fila, sujeto a aprobación sobre qué datos administra la institución. |
| Identidad y campos protegidos | El estudiante no modifica `id`, `student_code`, `role`, `access_status` ni `created_at`. El código se aporta en el registro y cualquier corrección posterior sigue el proceso institucional por definir. El correo se gestiona en Auth según la política de acceso. Rol y suspensión requieren operaciones administrativas autorizadas. Recuperar la contraseña no levanta la suspensión. |
| Catálogo y fotos | El catálogo expone una proyección de los avisos visibles, con los campos del objeto y la referencia autorizada al perfil del autor. Excluye correo, código estudiantil, chat y detalles de reconocimiento. Una foto se consulta con los permisos del aviso, incluso si se conoce su ruta. |
| Historial | Solo el autor consulta sus publicaciones privadas. Los filtros de catálogo y coincidencias respetan el mismo control de visibilidad que el detalle directo. |
| Conversaciones y devoluciones | Solo los participantes acceden al chat ordinario y al detalle privado de la devolución. Cada participante registra su confirmación. El estado visible del aviso puede reflejar la recuperación según las reglas del catálogo. |
| Incidentes y evidencia | El envío explícito crea el caso. El comité autorizado accede a la descripción y evidencia reportadas para atenderlo. La otra persona del chat no recibe el contenido del reporte. La evidencia queda en almacenamiento privado. El comité no adquiere acceso general al chat. |
| Estadísticas | Solo el rol administrativo autorizado consulta agregados del campus. |

FIND-23 debe combinar RLS para filas con permisos de columnas o una operación con una lista explícita de campos editables. Una política que permita actualizar la fila propia por sí sola no protege el rol ni la suspensión. Las pruebas deben cubrir acceso a filas, campos y archivos, incluido un intento directo de modificar un campo protegido.

## Conjunto ficticio reproducible

Los alias se sustituyen de forma consistente por UUID. A y B son estudiantes activos y C es administrador activo. Los perfiles se vinculan a identidades ficticias de Auth. Usar nombres de prueba para los perfiles, códigos ficticios para A y B, y fechas fijas de alta anteriores al primer aviso. Para este conjunto se usa hora del campus `America/Lima`, con las fechas de publicación a las 12:00 locales. Cada aviso tiene un título y una descripción ficticia, fecha del incidente igual al día de publicación, `updated_at` igual a la fecha de publicación o recuperación, y foto nula. Las descripciones no contienen datos privados.

| ID | Autor | Tipo | Título | Publicación | Visible en el conjunto | Estado inicial |
| --- | --- | --- | --- | --- | --- | --- |
| D1 | A | LOST | Libro verde | 2026-12-12 | Sí | PUBLISHED |
| D2 | B | FOUND | Llaves rojas | 2026-12-13 | Sí | RECOVERED |
| E1 | A | LOST | Mochila azul | 2027-01-04 | Sí | PUBLISHED |
| E2 | B | FOUND | Mochila azul | 2027-01-05 | Sí | PUBLISHED |
| E3 | A | FOUND | Termo gris | 2027-01-06 | Sí | RECOVERED |
| E4 | B | LOST | Mochila negra | 2027-01-07 | No | PUBLISHED |

E4 es un caso preparado de acceso restringido. Su visibilidad no presupone que un estudiante pueda retirar u ocultar avisos. Para este conjunto, D2 y E3 mantienen acceso al catálogo y E4 se incluye en los agregados administrativos. La visibilidad de recuperados y el ámbito definitivo de las estadísticas quedan por aprobar.

| Aviso | Conversación e iniciador | Entregante / receptor | Confirmaciones iniciales |
| --- | --- | --- | --- |
| D2 | CD2, A | B / A | B entrega el 2026-12-15 a las 10:00. A recibe a las 11:00. |
| E1 | CE1, B | B / A | Ninguna. Usar el chat cuando exista acuerdo sobre la devolución. |
| E3 | CE3, B | A / B | A entrega el 2027-01-10 a las 10:00. B recibe a las 11:00. |

Para las reservas iniciales de D2 y E3, crear su chat y reserva antes de la primera confirmación. Las fechas de la segunda confirmación fijan `recovered_at`. E1 comienza solo con el chat y se reserva al probar la devolución. Desde la base inicial, ejecutar la primera confirmación de E1 el 2027-01-15 a las 10:00 y la segunda a las 11:00. Repetir el escenario desde la base inicial en orden inverso. Para el caso de concurrencia, preparar por separado otro estudiante ficticio y otro chat para E1. Enviar dos intentos válidos de reserva desde chats distintos y comprobar que solo uno puede registrar ambas confirmaciones. Enviar luego dos confirmaciones válidas simultáneas para la reserva ganadora y comprobar una sola transición.

Para incidentes, agregar a CE1 un mensaje ficticio enviado por B y probar que cancelar el reporte mantiene la bandeja sin casos. Después, enviar como A un reporte vinculado a CE1 y a ese mensaje, con descripción ficticia y evidencia opcional. C puede atenderlo. B no puede resolverlo. El resultado del caso no cambia el estado de E1.

### Consultas y resultados esperados

Los ejemplos se ejecutarán después de aplicar [FIND-22](https://nildajob01.atlassian.net/browse/FIND-22) y [FIND-23](https://nildajob01.atlassian.net/browse/FIND-23) y cargar el conjunto ficticio. Usar la sesión y los permisos correspondientes a cada comprobación, con RLS activa. Las consultas usan los nombres del modelo. Si FIND-23 expone una vista o función autorizada en lugar de lectura directa sobre la tabla, usar ese punto de acceso para reproducir la misma consulta.

#### Búsqueda en el catálogo (sesión de A o B)

```sql
WITH criterios AS (
    SELECT 'mochila'::text AS nombre, NULL::text AS tipo
)
SELECT r.id, r.title, r.report_type
FROM public.reports AS r
CROSS JOIN criterios AS c
WHERE r.catalog_visible
  AND r.title ILIKE '%' || c.nombre || '%'
  AND (c.tipo IS NULL OR r.report_type = c.tipo)
ORDER BY r.created_at, r.id;
```

Con `tipo = NULL` devuelve E1 y E2. Con `'FOUND'` devuelve E2 y con `'LOST'`, E1. E4 queda fuera incluso en la sesión de su autor. Con `'paraguas'` no devuelve filas. Limpiar con `nombre = ''` y `tipo = NULL` devuelve D1, D2, E1, E2 y E3.

#### Historial propio (sesión de A y luego de B)

```sql
SELECT id, title, report_type, status, created_at
FROM public.reports
WHERE user_id = auth.uid()
ORDER BY created_at, id;
```

A obtiene D1, E1 y E3, y B obtiene D2, E2 y E4. E4 solo aparece en el historial de B. Los IDs devueltos son los UUID que se asignaron a esos alias al cargar el conjunto.

#### Estadísticas mensuales (sesión administrativa de C)

```sql
WITH seleccion AS (
    SELECT DATE '2027-01-01' AS mes, 'America/Lima'::text AS zona
), meses AS (
    SELECT mes AS inicio, zona FROM seleccion
    UNION ALL
    SELECT (mes - INTERVAL '1 month')::date, zona FROM seleccion
), limites AS (
    SELECT inicio AS mes,
           inicio::timestamp AT TIME ZONE zona AS desde,
           (inicio + INTERVAL '1 month') AT TIME ZONE zona AS hasta
    FROM meses
)
SELECT l.mes,
       COUNT(*) FILTER (
           WHERE r.report_type = 'LOST'
             AND r.created_at >= l.desde AND r.created_at < l.hasta
       ) AS perdidos,
       COUNT(*) FILTER (
           WHERE r.report_type = 'FOUND'
             AND r.created_at >= l.desde AND r.created_at < l.hasta
       ) AS encontrados,
       COUNT(*) FILTER (
           WHERE r.recovered_at >= l.desde AND r.recovered_at < l.hasta
       ) AS recuperados
FROM limites AS l
LEFT JOIN public.reports AS r
    ON (r.created_at >= l.desde AND r.created_at < l.hasta)
    OR (r.recovered_at >= l.desde AND r.recovered_at < l.hasta)
GROUP BY l.mes
ORDER BY l.mes;
```

Devuelve diciembre de 2026 con **1, 1, 1** y enero de 2027 con **2, 2, 1**. La primera confirmación de E1 mantiene esos resultados. La segunda cambia solo enero a **2, 2, 2**. Al seleccionar febrero de 2027, la fila de febrero devuelve **0, 0, 0**. Probar también que el punto de acceso a estadísticas deniega la consulta bajo la sesión de un estudiante. El filtro de fechas es un criterio de cálculo y el permiso administrativo debe aplicarse en el punto de acceso de FIND-23.

| Caso | Resultado esperado |
| --- | --- |
| Búsqueda de «mochila» | Todos → E1 y E2. Encontrados → E2. Perdidos → E1. E3 no coincide y E4 queda fuera. «Paraguas» devuelve cero filas. Limpiar devuelve D1, D2, E1, E2 y E3 con la visibilidad fijada para el conjunto. |
| Coincidencias | E1 sugiere E2 y E2 sugiere E1 con el título compartido del conjunto. E4 no se sugiere por estar restringido. D1 no tiene coincidencia por título con un hallazgo visible. Estos casos no fijan un algoritmo de ranking. |
| Historial por sesión | A → D1, E1 y E3. B → D2, E2 y E4. B ve E4 en su historial, mientras A no puede abrirlo por enlace directo. Ningún estudiante consulta el historial privado del otro. |
| Devolución de E1 | Cero o una confirmación → sigue publicado. Dos → recuperado una sola vez, con marca de la segunda confirmación. Reintentar no duplica filas. C o cualquier tercero no puede confirmar por A o B. |
| Totales como C para enero de 2027 | Inicio y tras la primera confirmación de E1 → 2 pérdidas, 2 hallazgos y 1 recuperación. Tras la segunda → 2, 2 y 2. Diciembre de 2026 se mantiene en 1, 1 y 1. Un mes sin datos devuelve tres ceros. Una consulta fallida devuelve error y la consulta como estudiante se deniega. |
| Alta de aviso | Un aviso válido creado como A queda asociado a A y se publica de inmediato. Si falta el título, la operación devuelve un error de validación y no guarda una fila. |

## Ajustes pendientes en el contrato de datos

- Quitar `category` y `location` del modelo de aviso, los ejemplos y los filtros del MVP. Mantener el lugar en `public_description`, añadir búsqueda por título y conservar el filtro por tipo. Revisar los ejemplos de coincidencias con FIND-29, que aún menciona categoría y ubicación.
- Sustituir la asignación de confirmaciones por publicador y reclamante por entregante y receptor de una devolución vinculada a una conversación. Alinear requisitos de identidad, unicidad, reintentos y fecha de recuperación.
- Reflejar la obligatoriedad del código estudiantil, el perfil protegido, la suspensión independiente de Auth y el registro mínimo visible al comité. Alinear también la publicación antes del reintento de la foto, la vinculación de incidentes a su chat y los agregados mensuales.
- Actualizar las referencias del contrato que aún describen aprobación previa o verificación por el administrador. El aviso se publica al guardar y la entrega la confirman sus participantes.

## Decisiones que requieren aprobación

- Validación del código de estudiante, verificación de correo antes del primer acceso, dominios e identificación del campus. Confirmar si el estudiante puede editar su nombre, qué campos ve cada rol y cómo se corrigen los datos institucionales.
- Asignación de roles administrativos, reactivación de cuentas y política de retención o borrado. Confirmar quién puede editar o retirar un aviso y qué ocurre con una reserva de entrega en curso.
- Campos y estados visibles en catálogo, alcance del contexto que puede consultar el comité, estados de atención y límites de la evidencia. Confirmar inclusión de avisos restringidos o retirados en los agregados y zona horaria del campus para producción.
- Criterio exacto y orden de similitud. Validar con FIND-32 cuándo se reserva la conversación ganadora y qué pasa si el acuerdo de entrega se cancela. Cualquier liberación futura debe respetar el mismo bloqueo por aviso y preservar la integridad de confirmaciones e historial.

Vincular estas decisiones con [FIND-12](https://nildajob01.atlassian.net/browse/FIND-12), [FIND-14](https://nildajob01.atlassian.net/browse/FIND-14) y las tarjetas dependientes. El modelo y las consultas son especificaciones para revisar antes de construir y verificar en desarrollo.
