# FIND-42 · Restablecer la contraseña del estudiante desde el enlace del correo

- Responsable: César Gutierrez
- Reportó: César Gutierrez
- Estado: Listo
- Tipo: Task

## Descripción

Completar el flujo de FIND-37 en una rama independiente. Al abrir el enlace del correo de Supabase, el estudiante podrá ingresar y confirmar su nueva contraseña. Validar el enlace, mostrar errores si venció o es inválido y volver al ingreso tras guardar. Cambiar la contraseña debe conservar el estado SUSPENDED. Probar en escritorio y móvil con datos ficticios y adjuntar resultados y PR sin credenciales.

## Comentarios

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

**César Gutierrez · 11/Dec/26 3:15 PM**

PR #28 integrado en main en el commit af5a6e2151a0e348c78de418770e3c7f841ea9c8. Nilda validó el commit 663ac7d en el Preview de Vercel conectado a findit-dev.

Cuenta activa: 11 de 11 comprobaciones superadas. Recibió el correo, cambió la contraseña y regresó al inicio de sesión. La anterior fue rechazada y la nueva permitió entrar a Home. La cuenta conservó su estado Activa.

Cuenta suspendida: recibió el correo y pudo cambiar la contraseña. La anterior fue rechazada y la nueva fue aceptada por el servicio de autenticación. El acceso estudiantil siguió bloqueado y el registro administrativo conservó el estado Suspendida. Si el navegador tenía una sesión del comité abierta, al terminar regresó al panel. El administrador conservó su acceso habitual.

[https://github.com/GutierrezCesar/findit/pull/28](https://github.com/GutierrezCesar/findit/pull/28)


## Adjuntos

Sin adjuntos en la exportación.
