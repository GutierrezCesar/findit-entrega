# Decisiones de FindIt para la presentación

La demo web y PWA se desarrolla en el **Instituto FindIt, sede Lima Centro**, una institución ficticia. Estos valores permiten implementar y probar el proyecto académico. Las conformidades individuales se registran en [FIND-12](https://nildajob01.atlassian.net/jira/browse/FIND-12).

| Tema | Regla para la demo | Actividades |
| --- | --- | --- |
| 1. Registro | Cada integrante usa su propio correo personal, con acceso a su bandeja, y un código único de nueve dígitos, guardado como texto (ejemplo: `202600123`). Confirma su correo antes del primer ingreso. Se comprueban el formato y la unicidad del código. El piloto simula la matrícula. | FIND-26 |
| 2. Cobertura | La demo cubre una sede. El estudiante escribe dónde perdió o encontró el objeto en la descripción del aviso. | FIND-26, FIND-27 |
| 3. Publicación | Una pérdida o un hallazgo aparecen al guardar en Home y Mis publicaciones. Se sugieren avisos visibles de otros estudiantes del tipo opuesto. El aviso permanece publicado aunque falten coincidencias. | FIND-27, FIND-29 |
| 4. Recuperación del objeto | Los dos estudiantes intercambian en privado un detalle que ayude a reconocer el objeto y coordinan la entrega. | FIND-28, FIND-32 |
| 5. Contacto e incidentes | La ficha y las coincidencias abren el chat con el autor. El comité recibe un caso cuando alguien envía un reporte con su descripción y, opcionalmente, una captura. Las fallas técnicas se comunican por separado. | FIND-28, FIND-31 |
| 6. Foto | Cada aviso admite una foto opcional, JPEG o PNG de hasta 5 MiB. Si falla la carga, se reintenta sobre el mismo aviso. La foto de un aviso privado conserva su restricción de acceso. | FIND-23, FIND-30 |
| 7. Devolución | Quien devuelve confirma «Entregado» y quien recibe confirma «Recibido», en cualquier orden. Con ambas confirmaciones el aviso pasa una sola vez a «Recuperado». | FIND-32, FIND-36 |
| 8. Privacidad | El catálogo muestra los avisos visibles y el nombre del autor. La carrera queda fuera del modelo de la demo. El correo, el código y el historial propio son privados. Solo los participantes leen el chat. El comité revisa la descripción y la evidencia enviada al reportar un incidente. | FIND-23, FIND-28, FIND-31 |
| 9. Administración | La persona designada para el piloto asigna el rol administrativo. Desde el panel, el comité puede suspender una cuenta y solicitar la recuperación de contraseña por correo. Cambiar la contraseña conserva la suspensión. La reactivación desde el panel y el registro de quién ejecuta cada acción quedan fuera de la demo. | FIND-37, FIND-38 |
| 10. Edición y retiro | Si necesita corregir o retirar un aviso, el autor se comunica con el comité por el canal institucional. La gestión de esa solicitud ocurre fuera de FindIt y queda fuera de las funciones y pruebas de la demo. | FIND-14, FIND-36 |

**Correo de la demo.** Usar el correo personal de cada integrante para registrarse, confirmar el primer ingreso y recibir los enlaces de recuperación. En la configuración de la demo se habilitan las direcciones concretas del equipo. Un segundo correo del mismo proveedor no adquiere acceso por compartir el dominio. Cada integrante abre sus propios enlaces. La documentación y las evidencias usan ejemplos enmascarados.

**Recorrido de presentación.** En web y PWA, dos estudiantes publican, buscan, conversan y confirman la devolución. En otro caso, el comité atiende un incidente, comprueba la suspensión en el registro y compara pérdidas, hallazgos y recuperaciones del mes elegido con el anterior. Los resultados de las pruebas se registran en FIND-39.
