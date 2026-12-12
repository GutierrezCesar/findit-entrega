# FIND-37 · Administrar perfiles y comprobar los efectos de la acción autorizada

- Responsable: Nilda
- Reportó: César Gutierrez
- Estado: Listo
- Tipo: Story

## Descripción

Entregable. Desde el panel, el administrador localiza un perfil y ejecuta la operación de gestión aprobada en FIND-12 y FIND-14. Registrar cuál se acordó, su efecto visible y si puede revertirse. Preparar la vista con datos ficticios mientras se implementan los permisos.

Mostrar únicamente la información necesaria para identificar la cuenta. Confirmar los cambios sensibles, aplicarlos desde una operación autorizada y manejar falta de permisos o fallo al guardar. Si se acuerda activar o desactivar acceso, comprobar el efecto desde esa cuenta al volver a entrar.

Cierre. Probar una acción permitida sobre un usuario ficticio, el efecto persistente y el rechazo de la misma operación con rol de estudiante. Comprobar además que un estudiante no puede ascender su propio rol. Adjuntar PR, regla aplicada y resultados sin datos personales.

Para entregar el cambio, aplica FIND-19. Trabaja en tu rama, enlaza el PR y adjunta las pruebas. Tras la aprobación independiente de la última versión y la resolución de observaciones, cualquier integrante con escritura puede integrar. Quien lo haga avisa en Jira y al equipo con el PR, el commit y la parte afectada.

## Comentarios

**Nilda · 08/Dec/26 12:45 PM**

Implementación completada y validada en Supabase local
con sesiones reales.

PR #16 integrado en main.
Commit: 9a16328.

Pendiente de aprobación formal y confirmación del
despliegue de la sexta migración y la función de
recuperación en findit-dev.



[https://github.com/GutierrezCesar/findit/pull/16](https://github.com/GutierrezCesar/findit/pull/16)

**Nilda · 10/Dec/26 11:45 PM**

Se validó en findit-dev el flujo de suspensión con cuentas reales de prueba.

* Reporte de un mensaje y consulta del incidente por el comité.
* Acceso a la ficha del remitente.
* Confirmación y ejecución de la suspensión.
* Persistencia del estado SUSPENDED en PostgreSQL.
* Restricción de la sesión existente y de nuevos intentos de acceso.
* Bloqueo de rutas administrativas para estudiantes.

Se comprobó que existen pruebas automatizadas de rechazo de suspensión y elevación de privilegios, con evidencia histórica de ejecución en Supabase local.

Queda pendiente repetir las pruebas de permisos en la versión final y completar el flujo de recuperación de contraseña, cuya pantalla de restablecimiento será implementada por César en una actividad independiente.

PR de implementación: #16.
La tarjeta permanece en Pruebas.

**César Gutierrez · 10/Dec/26 11:56 PM**

Pruebas de permisos con PR #28 (f2a49de) en Supabase local, con cuentas ficticias. Un estudiante intentó suspender a otro y recibió HTTP 403. El destinatario siguió ACTIVE y el comité sí pudo suspenderlo. Un estudiante intentó cambiar su rol a ADMIN y recibió HTTP 403. Su rol siguió STUDENT. Confirmé ambos estados en PostgreSQL. La suite permissions.mjs terminó con código 0 en una copia local con estas comprobaciones adicionales.

[https://github.com/GutierrezCesar/findit/pull/28](https://github.com/GutierrezCesar/findit/pull/28)

[https://github.com/GutierrezCesar/findit/pull/28](https://github.com/GutierrezCesar/findit/pull/28)

**Nilda · 11/Dec/26 3:02 PM**

*Validación remota de recuperación de contraseña — 11/12/2026*

Entorno: Vercel Preview conectado a findit-dev.
Versión de referencia: PR #28, commit 663ac7d.

Resultados:

* Solicitud de recuperación desde el comité exitosa.
* Correo de recuperación recibido.
* Restablecimiento de contraseña correcto.
* Contraseña anterior rechazada y nueva contraseña aceptada.
* La cuenta conserva el estado SUSPENDED y el acceso estudiantil sigue restringido.
* El registro y la ficha administrativa mantienen el estado Suspendida.
* La cuenta administrativa conserva su acceso habitual.

*Observación:* al completar el restablecimiento en un navegador con una sesión administrativa existente, la aplicación regresó al panel administrativo.

*Resultado:* flujo de recuperación de cuenta suspendida validado.

Pendiente: recuperación con cuenta activa, comprobación de la redirección sin una sesión previa y controles finales de permisos correspondientes a FIND-37.

**Nilda · 11/Dec/26 3:14 PM**

*Validación complementaria — Cuenta activa (11/12/2026)*

Entorno: Vercel Preview conectado a findit-dev.
Versión de referencia: PR #28, commit 663ac7d.

Resultado: 11/11 comprobaciones superadas.

Se verificó la solicitud y recepción del correo, el cambio de contraseña, la redirección al inicio de sesión, el rechazo de la contraseña anterior y el ingreso correcto con la nueva contraseña.

El estudiante puede acceder a Home y navegar por sus publicaciones. Su estado ACTIVE se conserva.

Los escenarios de recuperación de cuentas activas y suspendidas quedan validados. Se comunica a César para coordinar la integración del PR #28.

**César Gutierrez · 11/Dec/26 3:14 PM**

PR #28 integrado en main en el commit af5a6e2151a0e348c78de418770e3c7f841ea9c8. Nilda validó el commit 663ac7d en el Preview de Vercel conectado a findit-dev.

Cuenta activa: 11 de 11 comprobaciones superadas. Recibió el correo, cambió la contraseña y regresó al inicio de sesión. La anterior fue rechazada y la nueva permitió entrar a Home. La cuenta conservó su estado Activa.

Cuenta suspendida: recibió el correo y pudo cambiar la contraseña. La anterior fue rechazada y la nueva fue aceptada por el servicio de autenticación. El acceso estudiantil siguió bloqueado y el registro administrativo conservó el estado Suspendida. Si el navegador tenía una sesión del comité abierta, al terminar regresó al panel. El administrador conservó su acceso habitual.

[https://github.com/GutierrezCesar/findit/pull/28](https://github.com/GutierrezCesar/findit/pull/28)

**Nilda · 11/Dec/26 3:36 PM**

*Validación final de permisos*

Se ejecutó una prueba contra la Edge Function {{findit-admin-recovery}} desplegada en findit-dev, utilizando una sesión real del estudiante Nilda Demo (STUDENT/ACTIVE).

* Origen autorizado y perfil del solicitante verificados.
* Destinatario: cuenta de prueba FIND37-TEST-001.
* Resultado HTTP: 403.
* Código de respuesta: SIN_PERMISO.
* Se comprobó la bandeja del destinatario y no se recibió ningún correo nuevo de recuperación.

Las denegaciones de suspensión no autorizada y elevación de rol a ADMIN también cuentan con evidencia automatizada en el commit 2b3e773 del PR #27.

Las pruebas funcionales de recuperación de cuentas activas y suspendidas fueron superadas en el Preview del PR #28.

*Resultado final:* controles de permisos y criterios de cierre de FIND-37 satisfechos.

!HTTP403.png|width=466,alt="HTTP403.png"!


## Adjuntos

- HTTP403.png · Autor sin identificar en el CSV · 11/Dec/26 3:37 PM
