# FIND-36 · Mostrar a cada estudiante el estado de sus propios reportes

- Responsable: Elissa
- Reportó: César Gutierrez
- Estado: Listo
- Tipo: Story

## Descripción

Entregable. Vista Mis reportes con los objetos perdidos y encontrados creados por la cuenta actual, su fecha y su estado. Usar los estados de FIND-14 y las políticas de FIND-23. Preparar la interfaz con dos autores ficticios mientras se conecta la base.

Implementar carga, historial vacío, error y visualización después de publicar. Si se permite editar o retirar, mostrar únicamente las acciones aprobadas en FIND-12. Después de publicar, consultar las coincidencias del aviso. Recargar tras cada confirmación de la devolución y comprobar el estado.

Cierre. La cuenta A ve su aviso como Publicado inmediatamente. Con una sola confirmación la entrega sigue pendiente de la otra persona. Con ambas, el objeto figura como Recuperado. Un reporte de problema se tramita por separado. La cuenta B no puede consultar el historial privado de A ni abrir sus reportes restringidos mediante un enlace directo. Adjuntar PR y resultados de ambas sesiones, además de una captura móvil o vista previa.

Para entregar el cambio, aplica FIND-19. Trabaja en tu rama, enlaza el PR y adjunta las pruebas. Tras la aprobación independiente de la última versión y la resolución de observaciones, cualquier integrante con escritura puede integrar. Quien lo haga avisa en Jira y al equipo con el PR, el commit y la parte afectada.

## Comentarios

**Elissa · 11/Dec/26 7:42 PM**

FIND-36: Se implementó la vista Mis reportes para que cada estudiante pueda consultar sus propios reportes y sus estados. Se validó la publicación, la actualización a Recuperado después de las dos confirmaciones de devolución y la privacidad entre cuentas: el propietario puede consultar su reporte, mientras que otro usuario no tiene acceso.

Las pruebas de integración, Playwright, lint y build finalizaron correctamente en el entorno local de Supabase.

*Rama:* {{codex/FIND-36-mis-reportes-estado}}
*Commit:* {{681d132}}
*Revisor solicitado:* César.
*PR:* [Crear/ver PR FIND-36](https://github.com/GutierrezCesar/findit/pull/new/codex/FIND-36-mis-reportes-estado)

Pendiente: revisión y aprobación del PR, y adjuntar la vista previa visual.

**Elissa · 11/Dec/26 8:49 PM**

Se completaron las correcciones solicitadas durante la revisión de FIND-36.

Se reforzó la validación de la instancia local de Supabase antes de realizar escrituras, se mejoró la seguridad e idempotencia de los datos de prueba, se separó la configuración de las pruebas de integración y se corrigió el manejo de errores para conservar el historial cuando falla la carga del catálogo.

También se añadieron y ajustaron pruebas automatizadas. Las validaciones de lint, build y pruebas correspondientes finalizaron correctamente.

Los cambios fueron enviados al *PR #30* mediante el commit {{625261c}}.

*Estado actual:* Pendiente de revisión y aprobación.[~accountid:712020:4b5ac15d-0dd2-4f1e-81d0-00c4d93e8092] [~accountid:712020:dff859de-1c73-48b9-b82a-446fc980cc14]

**Elissa · 11/Dec/26 9:27 PM**

Se completó la actualización de la rama {{FIND-36}} con los últimos cambios de {{main}}.

* Se resolvieron los conflictos de integración.
* Se conservaron las funcionalidades de búsqueda de FIND-29 y Mis reportes de FIND-36.
* Se validó la suite de pruebas de usabilidad: *44 pruebas aprobadas*.
* Se creó el commit {{e067c43}} y se subieron los cambios al repositorio remoto.
* El PR #30 quedó actualizado y pendiente de revisión.

*Estado:* Implementación y validaciones completadas. Pendiente de revisión y aprobación del PR.[~accountid:712020:dff859de-1c73-48b9-b82a-446fc980cc14] [~accountid:712020:4b5ac15d-0dd2-4f1e-81d0-00c4d93e8092]

**Elissa · 11/Dec/26 11:33 PM**

Se completó la implementación de FIND-36: *Mis reportes y estado*.

* Se implementó la visualización de los reportes del usuario autenticado.
* Se incorporó el manejo de estados y errores, preservando el historial ante fallos temporales.
* Se validó la privacidad de los reportes.
* Se ejecutaron satisfactoriamente las pruebas de integración, usabilidad (46 casos), configuración, lint y build.
* Se creó el commit {{9bd1855}} y se actualizaron los cambios en la rama {{codex/FIND-36-mis-reportes-estado}}.
* Los cambios están disponibles en el PR #30 para revisión.

*Estado:* Implementación completada. Pendiente de revisión y aprobación.[~accountid:712020:4b5ac15d-0dd2-4f1e-81d0-00c4d93e8092] [~accountid:712020:dff859de-1c73-48b9-b82a-446fc980cc14]

**Elissa · 12/Dec/26 12:19 AM**

[~accountid:712020:4b5ac15d-0dd2-4f1e-81d0-00c4d93e8092] [~accountid:712020:dff859de-1c73-48b9-b82a-446fc980cc14]  Actualización de FIND-36

Se atendieron las dos observaciones bloqueantes identificadas durante la revisión del commit {{9bd1855}}.

*Correcciones realizadas:*

# *Validación del binding de Kong*
#* Se compara la dirección efectiva de la URL de Supabase con los bindings configurados en Kong.
#* Se evita tratar {{127.0.0.1}} y {{::1}} como direcciones equivalentes.
#* Se rechazan configuraciones incompatibles antes de ejecutar operaciones sobre la base de datos.
# *Autorización de datos privados*
#* Se priorizan los errores HTTP 401/403 de perfil, historial y conversaciones frente a errores tempranos del catálogo.
#* Se garantiza la limpieza de los datos privados previamente cargados.
#* Se conserva el comportamiento ante errores temporales y errores propios del catálogo.

*Pruebas y validaciones:*

* Pruebas de instancia y binding: 7 aprobadas.
* Regresiones Playwright: 6 aprobadas.
* Regresión integrada del orden catálogo → autorización: 2 aprobadas.
* ESLint: aprobado.
* Build: aprobado, con advertencia de tamaño de chunk superior a 500 kB.

Se verificó que los cambios no requieren modificaciones adicionales. No hubo escrituras en Supabase remoto ni cambios en RLS, migraciones o variables de entorno.

*Git:*

* Rama: {{codex/FIND-36-mis-reportes-estado}}
* Commit: {{d48c946}}
* Mensaje: {{FIND-36: corregir validación de Kong y autorización}}
* PR: [#30](https://github.com/GutierrezCesar/findit/pull/30)

*Estado:* implementación actualizada y subida al PR #30. Pendiente de nueva revisión.


## Adjuntos

Sin adjuntos en la exportación.
