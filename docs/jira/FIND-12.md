# FIND-12 · Validar las diez decisiones de FindIt para la demo

- Responsable: César Gutierrez
- Reportó: Nilda
- Estado: Listo
- Tipo: Subtask
- Tarea principal: FIND-2

## Descripción

Entregable. En la reunión completar una fila por tema con opciones, regla acordada, motivo, quién podrá actuar y tarjetas afectadas. Registrar la conformidad de César Gutiérrez y Nilda sobre las diez decisiones de la demo. Las propuestas de documentación sirven de punto de partida.

Acceso y publicación. (1) Quién se registra y con qué dominios. (2) Qué institución y ubicaciones cubre la primera versión. (3) Publicación inmediata de pérdidas y hallazgos en el muro y catálogo, con objetos similares al terminar. (4) Los dos estudiantes conversan en privado sobre los detalles del objeto y coordinan la entrega si lo reconocen. (5) Desde una coincidencia se abre el chat con el autor. El comité atiende el caso solo si alguien envía un reporte de problema.

Datos y administración. (6) Cantidad, obligatoriedad y límites de fotos. (7) Quien entrega confirma «Entregado» y quien recibe confirma «Recibido». Solo con ambas confirmaciones se marca Recuperado. (8) Qué datos son públicos, del autor o administrativos. (9) Quién asigna el rol administrador y qué gestión de usuarios se permite. (10) Quién edita o retira un aviso publicado y qué ocurre después.

Cierre. Registrar los diez acuerdos, las conformidades de César y Nilda y qué se demostrará en web y PWA. Precisar las operaciones administrativas y los indicadores de FIND-37 y FIND-38. Actualizar docs/decisions.md y las tarjetas afectadas antes de cerrar.

## Comentarios

**César Gutierrez · 04/Dec/26 10:11 AM**

Para la reunión. Usar una fila por decisión con propuesta, acuerdo final, razón y conformidad de los cuatro. Las opciones de fotos, moderación y verificación siguen abiertas hasta el acuerdo. Registrar también qué operaciones de gestión de usuarios y qué estadísticas entran en la demo. Vincular FIND-14 y las tarjetas afectadas si cambia un criterio.

**César Gutierrez · 06/Dec/26 6:28 PM**

Base para la reunión de los cuatro: el modelo reflejado en Figma y en las tarjetas es publicación inmediata, coincidencias y chat privado entre estudiantes. Cada persona confirma su parte de la devolución. El comité atiende únicamente problemas reportados. Registrar la conformidad individual y las demás decisiones de esta actividad.

**César Gutierrez · 07/Dec/26 9:20 AM**

Decisiones para contrastar antes de firmar el acta.

# Registro con correo institucional y código de estudiante. Precisar dominios admitidos.
# Piloto en el campus. Precisar institución y cobertura.
# Publicación inmediata y coincidencias al terminar.
# Verificación y coordinación entre estudiantes por chat privado.
# Chat con el autor desde la coincidencia. El comité interviene ante incidentes reportados.
# Foto opcional en el recorrido documentado. Precisar cantidad, peso y formatos.
# Entregado + Recibido = Recuperado.
# Precisar qué campos del perfil ve cada rol. La conversación y la evidencia del incidente son privadas.
# El comité puede suspender cuentas. Precisar quién otorga el rol y quién reactiva la cuenta.
# Precisar quién edita o retira avisos y qué ocurre si hay una entrega en curso.
Para la demo: comprobar el estado Suspendido en FIND-37 y la comparación mensual de tres indicadores en FIND-38. Registrar las cuatro conformidades y actualizar docs/decisions.md con las reglas definitivas.

**César Gutierrez · 08/Dec/26 7:30 PM**

Propuesta para revisión de los cuatro · 8 de diciembre de 2026

Para que Elissa pueda completar FIND-26, revisemos primero los puntos 1 y 2. Los datos oficiales deben venir de la institución. Las sugerencias sobre acceso, privacidad, administración y edición quedan abiertas a observaciones.

# Registro (FIND-26). Mantener el correo institucional y el código de estudiante obligatorios. Proponemos aceptar solo los dominios estudiantiles exactos que confirme la institución y verificar el correo mediante el enlace de Supabase antes del primer ingreso. Guardar el código como texto para conservar ceros iniciales, comprobar su formato oficial y evitar duplicados. Si la institución facilita un padrón autorizado, validar la correspondencia entre código y estudiante. Mientras tanto, distinguir en la demo «correo confirmado» de «matrícula verificada».
# Institución y cobertura (FIND-26). Proponemos una sola sede para el piloto. Falta confirmar el nombre oficial de la institución, la sede y los dominios. En cada aviso, el estudiante describe el lugar en texto libre. Para avanzar con las pruebas, usar datos ficticios y mantener separada la configuración del piloto real.
# Publicaciones (FIND-27 y FIND-29). Al guardar una pérdida o un hallazgo, el aviso aparece de inmediato en Home y en Mis publicaciones. Una pérdida sugiere hallazgos de otros estudiantes y viceversa. Si no hay coincidencias, el aviso sigue publicado.
# Recuperación del objeto (FIND-28 y FIND-32). Si alguien reconoce su pertenencia, abre el chat privado con quien publicó. Ambos pueden pedir o compartir detalles y acordar la entrega. Los detalles de propiedad quedan en esa conversación.
# Contacto e incidentes (FIND-31). Desde la ficha o una coincidencia se abre el chat con el autor. Solo enviar un reporte crea un caso para el comité; abrir el chat o cancelar el reporte deja la bandeja igual. El estudiante describe el problema y puede adjuntar una captura. Las fallas técnicas se reportan por separado.
# Fotografías (FIND-30). Para la demo se admite una foto opcional por aviso, JPEG o PNG, hasta 5 MiB. El aviso se puede publicar sin foto. Si falla la subida, se reintenta sobre el mismo aviso. La foto de un aviso privado conserva la misma restricción de acceso.
# Entrega (FIND-32). Quien devuelve marca «Entregado» y quien recibe marca «Recibido», en cualquier orden. La primera confirmación deja la entrega pendiente. La segunda cambia el estado a «Recuperado» una sola vez.
# Privacidad (FIND-23, FIND-28 y FIND-31). Proponemos que los estudiantes del campus vean el aviso, el nombre del autor, su carrera y sus publicaciones visibles. El correo, el código y el historial privado quedan fuera del catálogo. Solo los participantes leen el chat. Ante un incidente, el comité ve la descripción y la evidencia enviada. Estados propuestos para la bandeja: «Pendiente» y «Atendido», con el resultado registrado.
# Administración (FIND-37 y FIND-38). La institución designa al comité. Proponemos que la persona responsable designada por la institución otorgue el rol de administrador y que el comité registre quién suspende o reactiva una cuenta y por qué. Para reactivar, el estudiante se comunica con el comité y este revisa el caso. Recuperar la contraseña conserva la suspensión. El panel compara pérdidas, hallazgos y recuperaciones del mes y año elegidos con el mes anterior.
# Edición y retiro (FIND-14 y FIND-36). Proponemos que el autor solicite la corrección o el retiro y que el comité registre el motivo y el resultado. Un aviso retirado sale de Home y de las sugerencias. Si ya hay una entrega en curso, se conservan el chat, el historial y las confirmaciones existentes. El retiro por sí solo nunca marca «Recuperado».

Para responder aquí: indiquen institución y sede, dominios oficiales, formato del código con un ejemplo ficticio, si hay padrón para validarlo y si aprueban confirmar el correo antes del primer ingreso. Cada integrante puede dejar «Conforme con los 10 puntos» o «Propongo cambiar el punto X por…». Con los acuerdos de los cuatro, César actualizará docs/decisions.md y las tarjetas afectadas antes de cerrar FIND-12. La demo en web y PWA seguirá el recorrido desde la publicación hasta la doble confirmación, y en un caso separado se mostrará la atención de un incidente.

**Nilda · 08/Dec/26 7:37 PM**

*Conformidad de Nilda — Puntos 1 y 2*

*Punto 1 — Registro*

Estoy de acuerdo con las siguientes propuestas:

* Correo institucional y código de estudiante obligatorios.
* Validación de los dominios institucionales autorizados.
* Confirmación del correo antes del primer inicio de sesión.
* Almacenamiento del código de estudiante como texto para conservar los ceros iniciales.
* Validación del formato del código y prevención de duplicados.

Para el MVP, propongo no exigir la validación contra un padrón institucional mientras no tengamos acceso autorizado a dicho recurso. Debemos distinguir entre correo confirmado y matrícula verificada.

Asimismo, propongo permitir cuentas de prueba creadas directamente en Supabase con correos personales o ficticios para el entorno de desarrollo y la demo, sin flexibilizar las restricciones del registro institucional de la aplicación. Para las pruebas de recuperación de contraseña, se utilizarán correos accesibles.

Queda pendiente confirmar los dominios institucionales autorizados y el formato oficial del código de estudiante. Sugiero que los dominios sean configurables para que Elissa pueda avanzar con la implementación y las pruebas sin establecer valores ficticios como definitivos.

*Punto 2 — Institución y cobertura*

Estoy de acuerdo con:

* Limitar el MVP a una sola sede.
* Mantener la ubicación del objeto como texto libre.
* Utilizar datos ficticios durante las pruebas.
* Mantener separada la configuración de pruebas de la configuración institucional definitiva.

Queda pendiente confirmar el nombre oficial de la institución y la sede seleccionada.

*Conclusión:* conforme con los puntos 1 y 2, considerando las precisiones anteriores y los datos institucionales pendientes de confirmación por el equipo.

**César Gutierrez · 08/Dec/26 7:49 PM**

Para la presentación usaremos una institución ficticia: Instituto FindIt, sede Lima Centro. FIND-26 puede avanzar con el dominio configurable alumnos.findit.test y código único de nueve dígitos conservado como texto (ejemplo: [identificador omitido]). Para probar el correo usaremos un capturador local o un buzón de prueba accesible.

Nilda dejó constancia sobre los puntos 1 y 2. Para completar el criterio de cierre, cada integrante puede indicar aquí su conformidad con las diez decisiones o señalar el punto a corregir. Revisar las diez decisiones, los requisitos y las reglas de negocio en el PR de documentación.
[https://github.com/GutierrezCesar/findit/pull/21](https://github.com/GutierrezCesar/findit/pull/21)

**César Gutierrez · 08/Dec/26 7:50 PM**

Regla actualizada por César para la presentación: cada integrante usará su propio correo personal para registrarse, confirmar el primer ingreso y recibir los enlaces de recuperación. Esta indicación reemplaza el dominio ficticio mencionado antes. Para el piloto se habilitan individualmente las direcciones del equipo. El código ficticio sigue siendo único, de nueve dígitos, conservado como texto. Nilda había revisado la versión anterior de los puntos 1 y 2. La versión actual de las diez decisiones está disponible para conformidad del equipo.
[https://github.com/GutierrezCesar/findit/pull/21](https://github.com/GutierrezCesar/findit/pull/21)

**César Gutierrez · 09/Dec/26 5:24 PM**

Doy mi conformidad con los diez puntos de FIND-12 para la demo de FindIt, incluidos los ajustes de los puntos 8, 9 y 10 documentados en el PR #21 (commit e22162e).

**Nilda · 09/Dec/26 5:29 PM**

Conforme con las diez decisiones del equipo, incluido el uso de correos personales para la demo y las precisiones sobre privacidad, administración, edición y retiro de avisos. Revisé también los cambios del PR #21.

**Nilda · 09/Dec/26 5:31 PM**

Conforme con las diez decisiones, incluidos los últimos ajustes de privacidad, administración, edición y retiro de avisos.

**César Gutierrez · 09/Dec/26 5:47 PM**

César y Nilda confirmaron las diez decisiones de la demo, incluidos los ajustes de privacidad, administración y edición o retiro de avisos. Por decisión de César, las dos conformidades registradas en esta tarjeta cumplen el criterio de cierre. Nilda aprobó en GitHub la documentación revisada (commit e22162e). Al registrar este acuerdo, el PR #21 sigue abierto para su integración en main.



[https://github.com/GutierrezCesar/findit/pull/21](https://github.com/GutierrezCesar/findit/pull/21)


## Adjuntos

Sin adjuntos en la exportación.
