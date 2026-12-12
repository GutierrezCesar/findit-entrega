# Contrato de datos propuesto

Este documento propone el contrato entre React y Supabase para FIND-15, a partir del recorrido estudiantil de Figma. Es una base para que los frentes de interfaz y datos trabajen con los mismos nombres; **no es un esquema aprobado ni autoriza implementar tablas, migraciones, funciones o políticas**. Las diferencias con los documentos vigentes y las decisiones pendientes se mantienen visibles al final.

## Recorrido de referencia

1. Registrar e iniciar sesión con una cuenta de estudiante.
2. Publicar un objeto perdido o encontrado, con una foto opcional.
3. Consultar el catálogo, filtrar y revisar objetos similares.
4. Iniciar una conversación privada y enviar mensajes.
5. Registrar por separado la entrega y la recepción.
6. Cambiar el estado del reporte a `RECOVERED` solo cuando existan ambas confirmaciones válidas.
7. Enviar explícitamente al comité un incidente por mensaje o un reporte técnico.

Los identificadores de usuario y registro se representan como UUID en los ejemplos. Los ejemplos son ficticios; las convenciones de transporte (REST/RPC), paginación y formato de respuestas completas todavía no están definidas.

## Entidades y campos propuestos

### `profiles`

Extiende la identidad de `auth.users`. La contraseña la administra Supabase Auth y no se almacena en el perfil.

| Campo | Tipo propuesto | Descripción / estado |
|---|---|---|
| `id` | UUID | Identificador del usuario; referencia a `auth.users.id`. |
| `full_name` | TEXT | Nombre del estudiante. |
| `email` | TEXT | Correo institucional. |
| `student_code` | TEXT | Código de estudiante; obligatoriedad y validación pendientes de confirmar. |
| `role` | TEXT | Rol asignado; valores y asignación pendientes de confirmar. |
| `created_at` | TIMESTAMPTZ | Fecha de creación. |

No se especifican todavía nulabilidad, restricciones de formato ni valores permitidos para todos los campos.

### `reports`

Publicación de un objeto perdido o encontrado.

| Campo | Tipo propuesto | Descripción / estado |
|---|---|---|
| `id` | UUID | Identificador del reporte. |
| `user_id` | UUID | Autor; perfil que publicó el objeto. |
| `report_type` | TEXT | `LOST` o `FOUND`. |
| `title` | TEXT | Nombre del objeto. |
| `category` | TEXT | Categoría; vocabulario definitivo pendiente de confirmar. |
| `location` | TEXT | Ubicación relacionada; vocabulario pendiente de confirmar. |
| `incident_date` | DATE | Fecha de pérdida o hallazgo. |
| `public_description` | TEXT | Descripción visible en el catálogo. |
| `photo_path` | TEXT, nullable | Ruta de la foto opcional en Storage. |
| `status` | TEXT | En esta propuesta: `PUBLISHED` o `RECOVERED`; compatibilidad pendiente (ver abajo). |
| `created_at` | TIMESTAMPTZ | Fecha de publicación. |
| `updated_at` | TIMESTAMPTZ | Última actualización. |

La propuesta registra y hace visible la publicación inmediatamente después de validar y guardar los datos. No contempla aprobación administrativa previa en el flujo observado; esto contradice reglas vigentes y no se considera aprobado por este documento.

### `conversations`

Conversación privada asociada a una publicación.

| Campo | Tipo propuesto | Descripción |
|---|---|---|
| `id` | UUID | Identificador de conversación. |
| `report_id` | UUID | Publicación relacionada. |
| `publisher_id` | UUID | Autor de la publicación. |
| `claimant_id` | UUID | Usuario que inicia el reclamo. |
| `created_at` | TIMESTAMPTZ | Fecha de creación. |

Restricción propuesta: `UNIQUE(report_id, claimant_id)` para una conversación por publicación y reclamante.

### `messages`

Mensaje dentro de una conversación privada.

| Campo | Tipo propuesto | Descripción |
|---|---|---|
| `id` | UUID | Identificador del mensaje. |
| `conversation_id` | UUID | Conversación relacionada. |
| `sender_id` | UUID | Participante que envía el mensaje; se deriva de la sesión autenticada. |
| `content` | TEXT | Contenido del mensaje. |
| `created_at` | TIMESTAMPTZ | Fecha de envío. |

Solo publicador y reclamante participantes pueden leer y enviar mensajes. Los mensajes no forman parte del catálogo.

### `delivery_confirmations`

Registro de confirmaciones individuales de entrega y recepción.

| Campo | Tipo propuesto | Descripción |
|---|---|---|
| `id` | UUID | Identificador de confirmación. |
| `report_id` | UUID | Publicación relacionada. |
| `confirmation_type` | TEXT | `DELIVERED` o `RECEIVED`. |
| `confirmed_by` | UUID | Usuario autenticado que confirma; no debe confiarse en un valor libre enviado por React. |
| `confirmed_at` | TIMESTAMPTZ | Fecha de confirmación. |

Restricción propuesta: `UNIQUE(report_id, confirmation_type)`. Solo el publicador confirma `DELIVERED`; solo quien reclamó confirma `RECEIVED`. Nadie confirma por otra persona. El cambio a `RECOVERED` requiere ambas confirmaciones válidas.

### `incidents`

Incidente enviado explícitamente al comité, no a la otra persona de la conversación.

| Campo | Tipo propuesto | Descripción |
|---|---|---|
| `id` | UUID | Identificador del incidente. |
| `reported_by` | UUID | Usuario que envía el reporte; se deriva de la sesión autenticada. |
| `report_id` | UUID, nullable | Publicación relacionada, si corresponde. |
| `message_id` | UUID, nullable | Mensaje relacionado, si corresponde. |
| `incident_type` | TEXT | `MESSAGE` o `TECHNICAL`. |
| `description` | TEXT | Descripción obligatoria del problema. |
| `evidence_path` | TEXT, nullable | Ruta opcional de evidencia. |
| `status` | TEXT | Estado de atención; valores pendientes de definir. |
| `created_at` | TIMESTAMPTZ | Fecha de creación. |

El registro se crea únicamente cuando el usuario elige reportar y confirma el envío; enviar un mensaje no crea un incidente. La evidencia es opcional.

## Operaciones React–Supabase

Los ejemplos JSON muestran los campos funcionales, no imponen un protocolo HTTP ni un envoltorio universal de respuesta. La identidad que ejecuta una operación debe provenir de la sesión autenticada.

### 1. Registro de estudiante

**Servicios:** Supabase Auth y `profiles`.

Entrada de ejemplo:

```json
{
  "email": "estudiante@campus.edu.pe",
  "password": "PasswordDemo123",
  "full_name": "Bruno Ramirez",
  "student_code": "202600123"
}
```

Proceso propuesto: validar campos, crear identidad en Auth, crear perfil vinculado al UUID de Auth y validar el dominio de correo según los dominios que apruebe el equipo. Respuesta funcional esperada: identidad y perfil asociados, sin devolver ni persistir la contraseña en `profiles`.

**Pendiente:** el prototipo permitió observar el acceso, pero no el formulario de registro; confirmar si `student_code` es obligatorio y cómo se verifica.

### 2. Publicación inmediata

**Servicios:** Storage (`report-photos`) y tabla `reports`.

Entrada de ejemplo:

```json
{
  "report_type": "FOUND",
  "title": "Mochila azul",
  "category": "MOCHILAS_BOLSOS",
  "location": "Biblioteca central",
  "incident_date": "2026-12-06",
  "public_description": "Mochila azul encontrada en la biblioteca.",
  "photo_path": "reports/USER_UUID/REPORT_UUID.jpg"
}
```

Proceso propuesto: validar los datos; si hay foto, subirla a Storage y obtener su ruta; guardar el reporte; exponerlo inmediatamente al catálogo y presentar el resultado con objetos similares. Sin foto, `photo_path` es `null`. Si falla el guardado del reporte después de subir la foto, debe contemplarse la limpieza del archivo huérfano. No se debe mostrar una publicación que no se haya guardado correctamente.

El formato de éxito para esta operación no está definido. La interfaz debe distinguir publicación guardada de errores de almacenamiento o base de datos.

### 3. Consulta del catálogo

**Servicio:** `reports`.

| Parámetro propuesto | Tipo | Significado |
|---|---|---|
| `report_type` | TEXT opcional | `LOST`, `FOUND` o sin filtro. |
| `category` | TEXT opcional | Categoría seleccionada. |
| `location` | TEXT opcional | Ubicación seleccionada. |
| `status` | TEXT | Por defecto, solo publicaciones `PUBLISHED`. |

Ejemplo de elemento de respuesta:

```json
{
  "id": "uuid",
  "report_type": "FOUND",
  "title": "Mochila azul",
  "category": "MOCHILAS_BOLSOS",
  "location": "Biblioteca central",
  "incident_date": "2026-12-06",
  "public_description": "Mochila azul encontrada.",
  "photo_path": "reports/USER_UUID/REPORT_UUID.jpg",
  "status": "PUBLISHED",
  "created_at": "2026-12-06T15:30:00Z"
}
```

La respuesta pública no incluye correo, código de estudiante, información privada del perfil ni mensajes. El requisito actual también contempla búsqueda por nombre; el parámetro de búsqueda textual no está definido en esta propuesta y queda pendiente de alinear.

### 4. Consulta de objetos similares

**Servicio:** consulta de publicaciones en `reports`.

La propuesta compara tipo opuesto, categoría, título/nombre y ubicación; excluye el mismo reporte y reportes recuperados. Una coincidencia solo identifica publicaciones potencialmente relacionadas: no acredita propiedad. Los criterios, la puntuación y el orden de resultados deben validarse.

Ejemplo de respuesta:

```json
{
  "report_id": "uuid",
  "matches": [
    {
      "id": "uuid",
      "title": "Mochila azul",
      "category": "MOCHILAS_BOLSOS",
      "location": "Biblioteca central",
      "status": "PUBLISHED"
    }
  ]
}
```

### 5. Crear conversación y enviar mensajes

**Servicios:** `conversations` y `messages`.

Ejemplo de contexto para iniciar una conversación:

```json
{
  "report_id": "uuid",
  "claimant_id": "uuid",
  "publisher_id": "uuid"
}
```

El usuario autenticado debe coincidir con `claimant_id`. El publicador se obtiene y valida desde el reporte; un `publisher_id` proporcionado por React no es una fuente de autoridad y no debe aceptarse sin validación. Se propone una conversación única por par publicación/reclamante.

Entrada de mensaje:

```json
{
  "conversation_id": "uuid",
  "content": "Hola, creo que el objeto que publicaste es mío."
}
```

El remitente se determina por la sesión. Solo los participantes pueden consultar o enviar mensajes. El reporte de un mensaje es una operación independiente.

### 6. Confirmar entrega y recepción

**Servicio:** operación transaccional de Supabase, propuesta como RPC `confirm_delivery`.

Entrada para cada participante:

```json
{
  "report_id": "uuid",
  "confirmation_type": "DELIVERED"
}
```

La otra persona envía `"confirmation_type": "RECEIVED"`. La identidad se obtiene de la sesión autenticada, no de un `confirmed_by` arbitrario enviado por React.

| Confirmaciones válidas registradas | Estado propuesto del reporte |
|---|---|
| Ninguna | `PUBLISHED` |
| Solo `DELIVERED` | `PUBLISHED` |
| Solo `RECEIVED` | `PUBLISHED` |
| Ambas | `RECOVERED` |

La operación valida rol y participante, registra la confirmación y cambia el reporte a `RECOVERED` únicamente al existir ambas; el cambio final debe ser atómico. El contrato no define aquí el envoltorio de éxito. La transacción y las restricciones son propuestas para implementación futura, no creadas en FIND-15.

### 7. Enviar incidente al comité

**Servicios:** tabla `incidents` y Storage (`incident-evidence`) si se adjunta evidencia.

Ejemplo de incidente por mensaje:

```json
{
  "incident_type": "MESSAGE",
  "report_id": "uuid",
  "message_id": "uuid",
  "description": "El mensaje contiene contenido inapropiado.",
  "evidence_path": null
}
```

Ejemplo de incidente técnico:

```json
{
  "incident_type": "TECHNICAL",
  "report_id": null,
  "message_id": null,
  "description": "La aplicación presenta un error al cargar las fotografías.",
  "evidence_path": null
}
```

La descripción es obligatoria, la evidencia opcional, y el incidente se crea solo después de una acción explícita de envío. La interfaz debe informar si el envío tuvo éxito o falló. El reporte no debe revelar su contenido a la otra persona del chat. Los permisos del comité y el flujo de atención siguen pendientes.

## Seguridad y privacidad propuestas

- Supabase Auth administra identidades y sesiones; React no determina identidad a partir de un ID arbitrario del formulario.
- Activar RLS en las tablas que contengan datos de usuarios. Las reglas definitivas requieren pruebas con distintos roles y usuarios no autenticados.
- `profiles`: el usuario accede solo a los campos permitidos de su perfil.
- `reports`: lectura limitada a publicaciones visibles; solo propietario crea/modifica las propias según reglas por definir.
- `conversations` y `messages`: acceso exclusivo a publicador y reclamante participantes.
- `delivery_confirmations`: cada persona realiza solo su confirmación correspondiente.
- `incidents`: quien reporta accede a sus incidentes; el comité podrá gestionarlos según permisos que el equipo acuerde.
- Buckets propuestos: `report-photos` e `incident-evidence`. Las rutas no sustituyen la autorización de Storage.
- No exponer `service_role` ni secretos privilegiados en el navegador o en variables `VITE_`.

Estas son directrices del contrato. No se implementan políticas RLS, políticas de Storage, buckets ni claves en este cambio documental.

## Errores de aplicación propuestos

La interfaz debe mostrar mensajes comprensibles y no exponer errores internos de Supabase/PostgreSQL.

| Código | Situación | Mensaje para la interfaz |
|---|---|---|
| `AUTH_INVALID` | Credenciales incorrectas. | Correo o contraseña incorrectos. |
| `AUTH_REQUIRED` | Sesión inexistente o vencida. | Inicia sesión para continuar. |
| `VALIDATION_ERROR` | Campo obligatorio o formato inválido. | Revisa los datos ingresados. |
| `FORBIDDEN` | Sin permiso para la operación. | No tienes permiso para realizar esta acción. |
| `NOT_FOUND` | Registro inexistente o no visible. | No se encontró la información solicitada. |
| `DUPLICATE_CONVERSATION` | Ya existe chat para reporte y reclamante. | Ya tienes una conversación iniciada. |
| `INVALID_CONFIRMATION` | Usuario o tipo de confirmación no permitido. | No puedes confirmar esta acción. |
| `FILE_TOO_LARGE` | Archivo supera el límite. | La fotografía supera el tamaño permitido. |
| `FILE_INVALID` | Tipo de archivo no admitido. | Selecciona un archivo válido. |
| `STORAGE_ERROR` | Error al subir o consultar archivo. | No se pudo procesar el archivo. |
| `DATABASE_ERROR` | Error al consultar o guardar datos. | Ocurrió un error. Intenta nuevamente. |

Formato recomendado para errores de funciones propias:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Revisa los datos ingresados.",
    "details": {
      "title": "El nombre del objeto es obligatorio."
    }
  }
}
```

`details` debe contener información segura para mostrar; no incluir trazas, secretos ni mensajes técnicos internos. Los límites y formatos de archivos todavía deben definirse.

## Entorno propuesto

Variables públicas de cliente en `.env.local` (archivo local no versionado):

```env
VITE_SUPABASE_URL=https://PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=PUBLIC_ANON_OR_PUBLISHABLE_KEY
```

`.env.example` debe contener nombres y marcadores no secretos. Configurar variables públicas por entorno en Vercel. Las claves privilegiadas se mantienen exclusivamente en entornos seguros del servidor. Esta tarea no cambia configuración ni archivos de entorno.

## Compatibilidad y decisiones pendientes

La documentación existente contiene decisiones que no coinciden con el recorrido de Figma. Se registran para resolverlas, no para reemplazarlas silenciosamente:

| Tema | Propuesta FIND-15/Figma | Documentación vigente | Tratamiento en este entregable |
|---|---|---|---|
| Publicación | `PUBLISHED` y catálogo inmediatamente después de guardar. | README, `business-rules.md` y `decisions.md` proponen aprobación administrativa previa; `database.md` propone `pendiente`, `aprobado`, `rechazado`, `recuperado`. | No cambiar esos documentos ni declarar aprobada la publicación inmediata. Validar el estado y el control de moderación en T01/T03. |
| Reclamo | Conversación privada dentro de FindIt entre publicador y reclamante. | README, `business-rules.md`, `requirements.md` y `decisions.md` orientan al canal institucional y a la atención/validación administrativa. | Propuesta no aprobada; confirmar si el chat en la app reemplaza o complementa el canal existente. |
| Verificación | Dos confirmaciones individuales (`DELIVERED` y `RECEIVED`) producen `RECOVERED`. | README, `business-rules.md` y `decisions.md` atribuyen al administrador la verificación del detalle y el marcado de recuperado. | Preservar la regla actual hasta acuerdo explícito; decidir actor, detalle privado y máquina de estados. |
| Búsqueda | Filtros propuestos por tipo, categoría y ubicación; similares por tipo, categoría, título y ubicación. | `requirements.md` también exige búsqueda por nombre; no define un ranking de coincidencias. | Alinear el parámetro de búsqueda y aprobar criterios/puntuación de similares. |
| Registro | Ejemplo con correo, contraseña, nombre y código estudiantil. | `business-rules.md` exige dominio institucional aprobado; `decisions.md` aún pide confirmar dominios. | El código de estudiante sigue pendiente de confirmar como obligatorio y de definir su validación. |
| Fotos | Ruta opcional en `photo_path`; evidencia de incidente opcional. | `business-rules.md` propone máximo una foto por reporte. | Mantener opcionalidad; confirmar formatos y límites antes de implementar. |
| Incidentes | Tabla propuesta para reporte de mensaje/técnico y permisos del comité. | La documentación actual no define el esquema ni el flujo de atención del comité. | Mantener los permisos, estados de atención y flujo como pendientes. |

Las propuestas de este contrato deben validarse en T01/T03 y reflejarse de manera coordinada en README, `business-rules.md`, `database.md` y `requirements.md` solo después del acuerdo. El prototipo no determina por sí solo una decisión de negocio.

## Pruebas de integración propuestas para una implementación futura

1. Como estudiante autenticado, consultar catálogo y filtrar por tipo, categoría o ubicación; verificar que no se devuelvan datos privados.
2. Con una publicación ficticia, confirmar `DELIVERED` como publicador y comprobar que aún sigue en estado publicado.
3. Confirmar `RECEIVED` como reclamante y comprobar que solo entonces cambia a recuperado.
4. Intentar confirmar por otra persona y comprobar rechazo.
5. Enviar un incidente explícito y verificar que solo lo vean quien reporta y los roles del comité autorizados.

Estas pruebas son criterios propuestos; no se ejecutan en este entregable, ya que FindIt aún no integra el flujo React–Supabase.

## Estado de implementación — FIND-28

La aplicación autenticada reutiliza `findit_catalog` para listar reportes visibles y publicados, y consulta la RPC `findit_report_detail` por ID para abrir el detalle. La migración `20261210000100_find28_catalog_detail.sql` limita catálogo y detalle a reportes publicados y visibles de autores activos; una función auxiliar no expuesta en el esquema privado aplica el mismo filtro desde RLS. Las publicaciones privadas de otra cuenta y las de autores suspendidos devuelven cero filas. El catálogo expone solamente `full_name` como nombre público, el estado ya definido y los campos públicos existentes.

| Campo de FIND-28 | Fuente actual | Tratamiento |
|---|---|---|
| Tipo, nombre, descripción, fecha, estado y foto | `reports` y `findit_catalog` | Se muestran desde campos definidos. La foto se descarga por Storage autenticado según FIND-30. |
| Nombre del autor | `profiles.full_name` | Se devuelve solo en el RPC público de catálogo; no se devuelven correo ni código. |
| Ubicación | Texto libre de `reports.public_description` según FIND-12 | Se conserva dentro de la descripción; no hay columna separada en el esquema aplicado. |
| Categoría | Contrato propuesto, sin columna ni vocabulario aplicado | Pendiente de alineación con FIND-29/T01. No se crea campo, filtro ni valor ficticio. |
| Chat | `findit_open_chat`, `findit_send_message`, `conversations`, `messages` y políticas de participantes de FIND-23 | Se reutiliza en la aplicación autenticada. La demostración sin Supabase se identifica como simulada y no persistente. |

La lectura del detalle se resuelve con la RPC `SECURITY DEFINER`, que aplica la misma condición de visibilidad sin conceder `SELECT` directo sobre `user_id`; una fila inexistente y una fila privada ajena producen el mismo estado genérico en la interfaz para no permitir enumeración. La carga/error de consulta se presenta por separado. La validación de dos cuentas y las consultas localmente observadas se registran en la bitácora de cierre de FIND-28.
