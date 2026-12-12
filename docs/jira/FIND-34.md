# FIND-34 · Publicar en Vercel la versión probada y verificar el recorrido completo

- Responsable: Elissa
- Reportó: César Gutierrez
- Estado: Listo
- Tipo: Task

## Descripción

Entregable. Preparar una vista previa HTTPS y después una URL final para el commit integrado en main. Configurar la compilación Vite, carpeta de salida y variables públicas de Supabase por entorno. Revisar las URL de retorno de Auth y la apertura directa de las rutas de la app.

En la vista previa probar acceso y navegación antes de integrar. En la URL final ejecutar registro o acceso, publicación inmediata, coincidencias, búsqueda, historial propio, chat privado y devolución con ambas confirmaciones. En un caso aparte, enviar un reporte de problema desde el chat y comprobar su atención por el comité; contrastar la PWA con FIND-33 y reutilizar los casos de FIND-39. Registrar URL y commit para poder reproducir exactamente lo presentado.

Cierre. Todos los pasos críticos pasan con dos cuentas de estudiante y una del comité. Adjuntar enlace, identificación del despliegue, PR asociados y matriz de resultados. Si una corrección cambia el commit, repetir los casos afectados en la URL final antes de cerrar.

Para entregar el cambio, aplica FIND-19. Trabaja en tu rama, enlaza el PR y adjunta las pruebas. Tras la aprobación independiente de la última versión y la resolución de observaciones, cualquier integrante con escritura puede integrar. Quien lo haga avisa en Jira y al equipo con el PR, el commit y la parte afectada.

## Comentarios

**César Gutierrez · 04/Dec/26 10:12 AM**

Guía de entrega. Configurar en Vercel la compilación de Vite, la carpeta de salida y las dos variables públicas documentadas. Comprobar en Supabase las URL de autenticación que requiere el despliegue. Guardar URL HTTPS, commit desplegado y resultado del recorrido. Enlazar FIND-33 y la matriz de FIND-39.

**César Gutierrez · 09/Dec/26 4:34 PM**

Se creó el proyecto findit en Vercel y se conectó el repositorio privado GutierrezCesar/findit. Al solicitar el Preview de codex/FIND-34-despliegue-y-validacion (commit 6b4e0a9), Vercel bloqueó la compilación porque el autor del commit carece de permiso para desplegar en el proyecto. Para retomar, verificar el acceso del autor en Vercel y repetir el despliegue de la misma rama. La URL de pruebas para FIND-33 y FIND-39 queda pendiente. Detalle del intento:
[https://vercel.com/cesars-projects-43ccbda0/findit/9GJPJWwhWzdfVeQHrpc36RpeLXMJ](https://vercel.com/cesars-projects-43ccbda0/findit/9GJPJWwhWzdfVeQHrpc36RpeLXMJ)

**Elissa · 09/Dec/26 4:51 PM**

[~accountid:712020:4b5ac15d-0dd2-4f1e-81d0-00c4d93e8092] Estuve revisando el problema del despliegue de FIND-34 en Vercel.

Verifiqué mi configuración y todo parece estar correcto:

* Mi correo de Git ({{[correo omitido]}}) coincide con el autor del commit {{6b4e0a9}}.
* Mi cuenta de GitHub ({{Peluchina}}) aparece conectada a Vercel.
* El repositorio privado {{GutierrezCesar/findit}} ya está conectado al proyecto.

Sin embargo, Vercel bloqueó el Preview de la rama {{codex/FIND-34-despliegue-y-validacion}} porque indica que el autor del commit no tiene permisos para desplegar.

¿Podrías confirmarme si el equipo de Vercel está en el plan Hobby o Pro y revisar si tengo los permisos necesarios como colaboradora?

Necesitamos generar el Preview de esa misma rama para continuar con las pruebas de FIND-33 y FIND-39. Por ahora no he realizado cambios adicionales ni integrado nada en {{main}}.

**César Gutierrez · 09/Dec/26 4:55 PM**

Preview de Vercel listo para las pruebas del equipo en FIND-33 y FIND-39. Abran este enlace completo desde el celular o la computadora:
[Línea omitida en la copia pública por posible dato de acceso.]

La rama codex/FIND-34-validacion-preview parte del commit 6b4e0a9 de Elissa. El commit desplegado es 866ba23. El Preview usa las variables públicas de findit-dev y abre la pantalla de ingreso de estudiantes. Quedan pendientes las pruebas del equipo en sus dispositivos. No se hizo merge a main.

**César Gutierrez · 09/Dec/26 6:14 PM**

Dashboard del comité disponible en el Preview de la rama codex/FIND-34-validacion-preview (commit e9760a6). Enlace para la prueba de César en iPhone: [https://findit-m9b0dk52r-cesars-projects-43ccbda0.vercel.app/#/admin/dashboard](https://findit-m9b0dk52r-cesars-projects-43ccbda0.vercel.app/#/admin/dashboard)

Se verificó el ingreso con la cuenta de prueba del comité de findit-dev. En diciembre de 2026 el Dashboard mostró 3 perdidos, 3 encontrados y 0 recuperados. Abre Registro y Estadísticas. Pasaron las 9 pruebas de navegador de estas secciones. El nuevo enlace puede pedir iniciar sesión en Vercel. El enlace anterior del equipo sigue disponible para sus pruebas. Queda pendiente adjuntar en FIND-33 la captura desde el iPhone.

**Elissa · 12/Dec/26 1:53 AM**

Validación FIND-34 en producción — 12/12/2026

Estado: BLOQUEADA. La URL oficial [https://project-u01er.vercel.app/](https://project-u01er.vercel.app/)  carga la pantalla de ingreso, pero no hay una cuenta autorizada del comité disponible en el entorno revisado. Solo se identificaron variables de prueba locales para estudiantes; no se usó ninguna cuenta de estudiante ni se intentó iniciar sesión.

Por este motivo no se pudo verificar la aceptación de credenciales, creación de sesión, rol del comité, acceso al módulo ni redirección. No se observó un error de autenticación o permisos porque no se realizó el intento.

Despliegue indicado por César: 9ZJqEW48zUN9xL9UMrUZNM9jnEWY (SHA a554335); estos datos no se verificaron independientemente durante esta validación. Se necesita una cuenta autorizada de prueba del comité para continuar. No se ejecutó FIND-39.

**Elissa · 12/Dec/26 2:03 AM**

*Actualización de validación FIND-34 — 12/12/2026*

*Acceso manual del comité: EXITOSO.* Corrijo el estado BLOQUEADA del comentario anterior: realicé personalmente el inicio de sesión en producción con la cuenta autorizada de prueba del comité. Después del ingreso, la aplicación mostró el módulo de gestión con la lista de 7 estudiantes, sus estados de acceso y la opción «Ver ficha». La evidencia visual confirma que se alcanzó ese módulo.

*Pendiente de confirmación técnica:* todavía no he ejecutado/verificado {{findit_current_profile}}; por tanto, no afirmo aún que el perfil devuelva {{ADMIN/ACTIVE}}.

*Despliegue:* URL probada: [https://project-u01er.vercel.app/](https://project-u01er.vercel.app/)
César informó que el despliegue corresponde a {{findit-dev}} y compartió este deployment: [https://vercel.com/cesars-projects-43ccbda0/findit/9ZJqEW48zUN9xL9UMrUZNM9jnEWY](https://vercel.com/cesars-projects-43ccbda0/findit/9ZJqEW48zUN9xL9UMrUZNM9jnEWY). El identificador/SHA corto comunicado es {{a554335}}. No he podido verificar de forma independiente desde el panel de Vercel la conexión a Supabase ni recuperar el SHA completo. Existe una referencia anterior a {{f9339f3}}, por lo que solicito confirmar cuál es el SHA completo del deployment que sirve la URL definitiva.

No se ejecutaron los 19 casos de FIND-39; su aceptación queda a cargo de Nilda.

**Elissa · 12/Dec/26 2:29 AM**

h3. Evidencia final de validación – FIND-34

Se verificó desde la sesión autenticada del comité en producción ({{https://project-u01er.vercel.app/}}) la solicitud {{findit_current_profile}} en las herramientas del navegador (Network → Fetch/XHR → Response).

Respuesta observada:

{code:json}{
  "role": "ADMIN",
  "access_status": "ACTIVE"
}{code}

La captura de Network muestra la respuesta de la función y el módulo de registro de estudiantes después del ingreso del comité. No se incluyeron tokens, cookies ni encabezados de autorización.

*Evidencia complementaria ya verificada:* ingreso de estudiante exitoso e ingreso de comité exitoso. En Supabase, la cuenta de comité está relacionada con su perfil y los valores {{role = ADMIN}} y {{access_status = ACTIVE}} fueron confirmados.

*Deployment:* {{https://project-u01er.vercel.app/}}
*Proyecto Supabase:* {{findit-dev}} (conexión confirmada por César).
*SHA:* {{a55433504070c8378c89bc8a9702074bcba40d77}} (confirmado por César).

Los 19 casos de FIND-39 no forman parte de esta validación y serán coordinados por Nilda y César.


## Adjuntos

Sin adjuntos en la exportación.
