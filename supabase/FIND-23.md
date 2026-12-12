# FIND-23 · Permisos y pruebas locales

Aplicar las migraciones nuevas después de FIND-22. Las funciones expuestas usan SQL fijo y `search_path` vacío. Su propietario es un rol sin inicio de sesión ni privilegio de omitir RLS, con permisos explícitos sobre las tablas y columnas que necesita. Los clientes no heredan ese rol y tampoco pueden acceder al esquema privado o ejecutar directamente las funciones internas de FIND-22. Los puntos de escritura usan la identidad de la sesión y comprueban el estado de acceso de la cuenta.

Las funciones del ejecutor obtienen el UUID mediante `findit_private.request_user_id()`. Esta lee el `sub` que la API de Supabase establece a partir del JWT validado, con compatibilidad para los dos formatos de claim documentados. La función es de invocador y solo se concede ejecución al rol ejecutor. Las políticas que se evalúan directamente como `authenticated` siguen usando `auth.uid()`. Una migración posterior actualiza las dos funciones de devolución integradas en FIND-22, conservando sus restricciones y permisos. [Guía oficial de Supabase](https://supabase.com/kb/troubleshooting/permission-errors-when-granting-custom-roles-access-to-the-auth-schema-9e32e7)

| Operación | Estudiante activo | Comité activo | Suspendido o anónimo |
| --- | --- | --- | --- |
| Perfil | Leer su proyección mínima. Sin escritura directa ni lectura de rol, correo o código. | Leer su propia proyección. Suspender a un estudiante asociado al mensaje reportado mediante la operación del comité. | Sin datos de aplicación. |
| Publicar, catálogo e historial | Publicar con autor de sesión. Catálogo con campos del aviso y publicaciones visibles abiertas. Historial propio por RLS. | Sin acceso general a historiales. | Sin datos ni publicación. |
| Chat y mensajes | Abrir desde aviso visible y abierto. Leer y enviar solo como participante. | Sin acceso al chat ordinario. | Sin acceso. |
| Reserva y confirmación | La operación de FIND-22 valida actores, serializa la reserva y acepta únicamente la confirmación propia. FIND-23 aplica provisionalmente el bloqueo por suspensión descrito abajo. | Sin acceso. | Sin acceso. |
| Incidentes | Reportar explícitamente un mensaje de su chat. Sin facultad para resolver ni listar incidentes administrativos. | Leer descripción y evidencia reportadas y registrar el resultado. | Sin acceso. |
| Fotos privadas en Storage | Cargar al aviso propio antes de vincular. Leer como autor o si la foto vinculada pertenece al catálogo abierto. | Sin acceso general a fotos. | Sin carga ni lectura. |
| Evidencia en Storage | Cargar a la ruta reservada de un incidente propio aún sin resolver. Leer como reportante. | Leer la captura reportada. | Sin carga ni lectura. |

Los buckets son privados. La autorización combina el bucket, la ruta exacta y el vínculo con el aviso o incidente. La carga no permite borrar ni reemplazar un objeto. Se puede reintentar una carga fallida o enlazar una foto ya subida al mismo aviso. El cliente descarga archivos con una sesión autorizada. Una URL firmada previamente emitida conserva el acceso hasta que vence, por lo que los flujos que necesitan revocación inmediata deben usar la descarga autenticada.

Siguen cerradas la edición de perfil, asignación de rol, reactivación, edición y retiro de avisos, acceso adicional al perfil del autor o contexto del chat, estadísticas administrativas y cancelación o reasignación de reservas. El catálogo abre solo el estado con visibilidad confirmada, `PUBLISHED`. La taxonomía de estados de incidentes y los límites específicos de evidencia siguen pendientes. La bandeja determina si el caso está resuelto a partir de `resolved_at`. La columna `status` queda reservada, sin valor asignado por FIND-23. La comunicación de un problema técnico queda aparte del reporte de mensajes.

**Compatibilidad del alta de incidentes.** FIND-22 exige `incidents.status NOT NULL`. La migración de FIND-23 retira esa restricción antes de crear la función de alta que omite la columna. El `CHECK` de FIND-22 sigue rechazando texto vacío cuando se proporciona un valor y permite `NULL` una vez retirada la obligatoriedad.

**Decisión provisional pendiente de aprobación.** FIND-23 exige que ambos participantes estén activos para reservar o confirmar. Si se suspende a cualquiera después de reservar, se bloquean las confirmaciones y los reintentos, conservando la reserva y las confirmaciones previas. El equipo debe aprobar este comportamiento y decidir cómo se retoma o cancela la devolución. [FIND-12](https://nildajob01.atlassian.net/browse/FIND-12) · [FIND-32](https://nildajob01.atlassian.net/browse/FIND-32)

## Cómo reproducir

1. Desde un checkout desechable, seguir la [guía de FIND-22](README.md) para iniciar la instancia local y ejecutar `supabase db reset --local`. Este reset es necesario si se probó la versión anterior de las migraciones de FIND-23. Verificar el historial con `supabase migration list --local`. Deben aparecer también `20261207000300`, `20261207000400` y `20261207000500`.
2. A partir de la salida de `supabase status`, configurar las variables de entorno `FINDIT_TEST_URL`, `FINDIT_TEST_PUBLIC_KEY` y `FINDIT_TEST_AUTH_ADMIN_KEY` con los valores **locales** de URL, clave pública y clave de administración de Auth. No guardar esos valores en Git ni adjuntarlos como evidencia. La prueba requiere Node.js 22 y un contexto Docker local.
3. Seleccionar el nombre exacto del contenedor local que muestra `docker ps` y ejecutar:

```powershell
node supabase/tests/permissions.mjs $FindItTestContainer
```

El script comprueba los permisos efectivos en PostgreSQL, genera identidades temporales, inicia sesiones reales y envía peticiones directas a PostgREST y Storage. Comprueba que una segunda resolución no cambia el resultado y que suspender a un participante tras la primera confirmación impide completar la devolución sin perder la reserva ni el historial. Deja sus datos en la instancia desechable. Para empezar con una base limpia, repetir el reset local. Las pruebas de integridad de FIND-22 que esperan cero permisos de cliente se ejecutan contra la versión anterior a FIND-23. Su prueba de concurrencia puede repetirse sobre la pila completa porque llama a las operaciones internas como propietario local.

## Estado de validación

- Validaciones estáticas: sintaxis del script con `node --check`, revisión de permisos y comprobación del diff.
- Pendientes de ejecución: aplicar las migraciones localmente, ejecutar el script con sesiones reales y repetir la prueba de concurrencia. Al validar, registrar versiones y resultados sin credenciales ni datos personales.
