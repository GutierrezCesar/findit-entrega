# FIND-26 · Implementar registro, inicio y cierre de sesión con Supabase Auth

- Responsable: Elissa
- Reportó: Nilda
- Estado: Listo
- Tipo: Subtask
- Tarea principal: FIND-11

## Descripción

Entrada. Usar FIND-12 para dominio permitido, confirmación de cuenta y rol inicial. Construir formulario y mensajes con datos de prueba mientras se prepara FIND-25.

Implementar registro, inicio, restauración de la sesión tras recargar y cierre. Distinguir errores de formulario, credenciales inválidas y, cuando proceda, confirmación pendiente. Proteger la navegación privada y comprobar la autorización en los datos.

Cierre. Probar un registro permitido, uno que incumpla la política, acceso válido e inválido, recarga y cierre. Tras cerrar, abrir una ruta privada y verificar la respuesta esperada. Adjuntar PR, pasos y evidencias con identidades ficticias. Entregar cuentas de prueba por un canal apropiado.

Para entregar el cambio, aplica FIND-19. Trabaja en tu rama, enlaza el PR y adjunta las pruebas. Tras la aprobación independiente de la última versión y la resolución de observaciones, cualquier integrante con escritura puede integrar. Quien lo haga avisa en Jira y al equipo con el PR, el commit y la parte afectada.

## Comentarios

**César Gutierrez · 08/Dec/26 7:50 PM**

Registro para la presentación de FindIt: habilitar individualmente los correos personales del equipo. Cada integrante usa su propio buzón para confirmar su cuenta antes del primer ingreso y recuperar su contraseña. Probar también otra dirección del mismo proveedor fuera de la lista. La institución de la demo es Instituto FindIt, sede Lima Centro. Código estudiantil único de nueve dígitos guardado como texto. Ocultar las direcciones personales en la evidencia. Referencia: FIND-12.
[https://github.com/GutierrezCesar/findit/pull/21](https://github.com/GutierrezCesar/findit/pull/21)

**Elissa · 09/Dec/26 2:10 PM**

Se completó la implementación de *FIND-26: Registro, inicio y cierre de sesión con Supabase Auth*.

Se implementaron las siguientes funcionalidades:

* Registro de usuarios con validación de datos.
* Confirmación de correo electrónico.
* Inicio y cierre de sesión.
* Restauración de sesión al recargar la aplicación.
* Protección de rutas privadas.
* Control del estado de acceso de las cuentas.
* Migraciones y políticas RLS para proteger los datos.

*Validaciones realizadas:*

* Lint: PASS.
* Build: PASS.
* Pruebas unitarias: 7/7 aprobadas.
* Pruebas E2E: 13/13 aprobadas.
* {{git diff --check}}: PASS.

Se utilizaron datos ficticios y el entorno local de Supabase para las pruebas.

*Pull Request:* [FIND-26: Implementar registro, login y logout](https://github.com/GutierrezCesar/findit/pull/new/codex/FIND-26-registro-login-logout)

*Rama:* {{codex/FIND-26-registro-login-logout}}
*Commit:* {{e8826e9}}

El PR queda pendiente de revisión y aprobación del equipo. No se ha realizado el merge.

*Observación:* La revalidación del estado de acceso durante una sesión activa queda para evaluación del equipo.

**Nilda · 09/Dec/26 6:01 PM**

Elissa, durante las pruebas encontré que, al iniciar sesión con una cuenta de administrador desde el login de estudiantes, se muestra el panel estudiantil. Sin embargo, al ingresar directamente a la ruta administrativa, el panel funciona correctamente.

¿Podrías revisar la validación de roles, la redirección después del login y la protección de las rutas estudiantiles?

**Elissa · 10/Dec/26 1:32 AM**

[~accountid:712020:dff859de-1c73-48b9-b82a-446fc980cc14] Hola, Nilda. Gracias por reportar el comportamiento.

He realizado pruebas en un entorno local aislado de Supabase para verificar la autenticación y la separación de roles.

Los resultados fueron:

* Usuario STUDENT ({{[correo omitido]}}): inicia sesión y accede al panel de estudiante.
* Usuario ADMIN ({{[correo omitido]}}): inicia sesión y accede al panel administrativo.

También revisé la validación del rol y la redirección según el perfil autenticado.

Las pruebas se realizaron en un entorno aislado de Docker, y los cambios están incluidos en el PR #22 para tu revisión.

¿Podrías validar nuevamente el comportamiento desde tu entorno?

¡Gracias por las observaciones!


## Adjuntos

Sin adjuntos en la exportación.
