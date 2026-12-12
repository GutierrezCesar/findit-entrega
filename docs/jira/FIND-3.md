# FIND-3 · Describir el recorrido mínimo del estudiante y del administrador

- Responsable: César Gutierrez
- Reportó: Nilda
- Estado: Listo
- Tipo: Subtask
- Tarea principal: FIND-2

## Descripción

Entregable. Redactar el ejemplo que se repetirá en las pruebas finales. Usar un objeto ficticio y dos papeles claramente diferenciados, estudiante y administrador.

Describir cómo se registra o inicia sesión, cómo publica un hallazgo o una pérdida, cómo aparece de inmediato en el muro y en el catálogo, cómo se busca, qué datos ve el reclamante y cómo abre el chat desde un objeto similar y cómo cada estudiante confirma su parte de la entrega. En un segundo escenario alguien reporta un problema y el comité revisa el caso. Señalar las reglas cuya validación corresponde a FIND-12.

Cierre. El documento identifica quién actúa, qué cambia y qué pantalla o estado demuestra cada paso. Otra persona puede recorrer el ejemplo en voz alta desde el reporte hasta Recuperado y distinguir la web de la instalación de la misma web como PWA. Enlazar la versión revisada.

## Comentarios

**César Gutierrez · 07/Dec/26 9:16 AM**

Guion de prueba final · FIND-3 · Versión revisada con el diseño de FIND-24

Escenario 1 — De un hallazgo a un objeto recuperado

# Ana y Bruno ingresan con cuentas ficticias de estudiante. Si es su primera vez, se registran con su código de estudiante y correo institucional. Evidencia: al iniciar sesión, cada uno ve su Home de estudiante.
# Ana encuentra un termo verde. En Publicar elige «Encontré un objeto», ingresa el nombre, selecciona la fecha y describe el lugar. Puede adjuntar una foto. Al publicar, el aviso aparece de inmediato en Home, se puede buscar en el catálogo y Ana lo ve en Mis publicaciones.
# Bruno perdió su termo. Desde Home puede buscar «termo» y filtrar «Alguien lo encontró». También puede publicar su pérdida y abrir el aviso de Ana desde «Hallazgos parecidos». Ve el objeto, la foto si existe, el nombre de quien publicó, la fecha y la descripción pública. Abre el chat privado con Ana desde esa coincidencia.
# En el chat Bruno describe una característica que Ana dejó fuera del aviso. Ambos acuerdan dónde encontrarse. Al entregar el termo, Ana confirma «Lo entregué». El chat muestra que falta la recepción. Bruno confirma «Lo recibí» y recién entonces se muestra «Objeto recuperado».

Escenario 2 — Reporte al comité, independiente de la devolución
En otra conversación ficticia, alguien pide la contraseña institucional. Bruno abre Opciones → Reportar conversación, describe lo ocurrido, adjunta una captura y envía el reporte. El comité entra por su propio acceso, abre Incidentes y revisa el nombre del estudiante, la descripción y la evidencia. Si decide suspender la cuenta, confirma la acción y comprueba «Suspendida» en el registro de estudiantes. Resolver el incidente no confirma una entrega.

Web y móvil: el recorrido se prueba en navegador. En el celular, Chats abre primero la lista de conversaciones. FIND-33 comprueba por separado la instalación de la misma web como PWA y su apertura desde el ícono.

Decisiones que deben ratificar los cuatro en FIND-12: registro e institución, publicación directa, verificación privada y responsabilidad de quienes coordinan, fotos, doble confirmación, privacidad, designación del comité y edición o retiro de avisos. Este guion recoge el diseño vigente. La prueba con cuentas reales de ensayo y Supabase corresponde a la etapa de implementación.

Figma web: [https://www.figma.com/proto/Ynqxjey3uifCdsue1ow8RJ/FindIt?node-id=157-2&page-id=4%3A2&scaling=scale-down](https://www.figma.com/proto/Ynqxjey3uifCdsue1ow8RJ/FindIt?node-id=157-2&page-id=4%3A2&scaling=scale-down)
Figma móvil: [https://www.figma.com/proto/Ynqxjey3uifCdsue1ow8RJ/FindIt?node-id=154-2&page-id=5%3A2&scaling=scale-down](https://www.figma.com/proto/Ynqxjey3uifCdsue1ow8RJ/FindIt?node-id=154-2&page-id=5%3A2&scaling=scale-down)


## Adjuntos

Sin adjuntos en la exportación.
