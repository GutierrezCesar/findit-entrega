# FindIt · Repositorio de entrega

- [Aplicación en Vercel](https://project-u01er.vercel.app/)
- [Prototipo en Figma](https://www.figma.com/design/Ynqxjey3uifCdsue1ow8RJ/FindIt)
- [Registro de Jira y aportes por integrante](docs/jira/)
- [Matriz de aceptación](docs/find-39-matriz-pruebas.md)
- [Migraciones de Supabase](supabase/migrations/)

# FindIt

Aplicación web para reportar y recuperar objetos perdidos en una institución educativa. Un estudiante publica un hallazgo o una pérdida. Un administrador revisa el reporte y, tras confirmar la devolución, lo marca como recuperado.

Este repositorio contiene la base documental y la aplicación web del MVP de FindIt, desarrollada con React y Vite. La conexión con Supabase permite consultar el catálogo de reportes publicados mediante la función `findit_catalog`. Los estudiantes activos ingresan con su cuenta de prueba para consultar los avisos.

## Web y aplicación instalable

FindIt se abrirá desde una URL en computadora o celular. La misma web se podrá instalar desde un navegador compatible como aplicación web progresiva (PWA), con un icono propio y una ventana independiente. El alcance inicial cubre el uso con conexión a internet y la instalación desde el navegador.

### Recorrido que validarán los cuatro en la reunión

1. Un estudiante inicia sesión y reporta un objeto perdido o encontrado con nombre, categoría, lugar, fecha y una foto opcional.
2. El administrador revisa y aprueba el reporte. El catálogo permite buscar y filtrar los objetos publicados.
3. Quien reconoce su objeto lo reclama en privado por el canal institucional. El administrador verifica un detalle que se mantuvo privado.
4. Tras confirmar la devolución, el administrador marca el reporte como recuperado.

La demostración final usa cuentas y objetos ficticios. Se abre la URL publicada en Vercel y se muestra cómo instalar y abrir FindIt en un celular compatible.

## Cómo llevar una actividad de Jira a la entrega

En la primera reunión, los cuatro validan las diez decisiones en FIND-12 y sortean las actividades en FIND-5. Hasta el sorteo, las tarjetas quedan sin asignar. Cada integrante actualiza su actividad en Jira y enlaza su trabajo en GitHub. [Abrir el backlog](https://nildajob01.atlassian.net/jira/software/projects/FIND/boards/3/backlog).

| Sprint | Qué debe poder comprobar el equipo al cerrarlo |
| --- | --- |
| 1 · Preparación | Los cuatro conocen el alcance y los permisos, pueden acceder al entorno y reproducir el arranque de la aplicación. Se comprueban la base web, la autenticación y las políticas iniciales. [Base React, Vite y Tailwind](https://nildajob01.atlassian.net/browse/FIND-40) |
| 2 · Reportar y buscar | Un estudiante registra una pérdida y un hallazgo, consulta sus estados privados y encuentra un objeto visible mediante los filtros. [Mis reportes](https://nildajob01.atlassian.net/browse/FIND-36) |
| 3 · Moderar y recuperar | Se prueban fotos, moderación, acreditación de propiedad y devolución. El administrador gestiona usuarios y consulta totales contrastados con datos de ejemplo. [Usuarios](https://nildajob01.atlassian.net/browse/FIND-37) · [Estadísticas](https://nildajob01.atlassian.net/browse/FIND-38) |
| 4 · Publicar y defender | Desde la URL de Vercel se reproduce el recorrido en navegador y en la app instalada. Cada integrante demuestra su actividad y una revisión. [Pruebas de aceptación](https://nildajob01.atlassian.net/browse/FIND-39) · [Entrega a supervisión](https://nildajob01.atlassian.net/browse/FIND-35) |

El equipo completa manualmente cada sprint cuando todas sus tarjetas y subtareas están en **Listo** y otra persona puede abrir las evidencias y repetir las comprobaciones. Entonces se inicia el siguiente. Si falta un insumo, enlaza la tarjeta que lo entrega, indica qué necesitas y adelanta el diseño, los ejemplos ficticios o las pruebas que puedas preparar.

| Estado | Qué hace quien toma la actividad |
| --- | --- |
| **Por hacer** | Lee la descripción, los comentarios de guía y el criterio de cierre. Registra el resultado del sorteo cuando se realice. |
| **En curso** | Toma la actividad sorteada. Para cada actividad que cambie archivos, crea su propia rama desde `main`, por ejemplo `feat/FIND-27-formulario`. Si necesitas apoyo, escribe qué insumo falta y qué puedes adelantar. |
| **En revisión** | Cada integrante, incluido César, abre el PR de su actividad hacia `main` y lo enlaza en Jira. Adjunta las pruebas y, para un cambio visual, la vista previa o capturas con pasos reproducibles. Para un PR de César, pide revisión a uno de los otros tres. Para el de un compañero, solicita revisión a César como líder. Cualquiera de los otros dos compañeros puede revisar y aprobar sin esperar aviso de César. Basta una aprobación independiente de la última versión. |
| **Pruebas** | Comprueba el criterio de cierre y registra qué hiciste, qué esperabas y qué ocurrió. Para un diseño o documento, comprueba los puntos acordados con quien lo revisa. Si hace falta corregir algo, vuelve a **En curso** y deja anotado el motivo. |
| **Listo** | Con las pruebas satisfactorias, las solicitudes de cambios resueltas y la última versión aprobada, cualquier integrante con permiso de escritura, incluido el autor, puede hacer el merge desde GitHub. Quien integra avisa al equipo y deja en Jira el enlace al PR, el commit y qué parte cambió. Para un acuerdo o diseño, guarda la entrega revisada. |

**Aviso de merge.** Quien vaya a integrar lo indica en el PR. Al terminar, publica el aviso en la tarjeta y en el canal compartido del equipo. Completa los campos entre corchetes.

> [FIND-…] ya está en main · [enlace al PR] · commit [SHA] · cambió [pantalla, tabla o módulo]. Si tu rama toca esa parte, incorpora origin/main y repite [prueba].

Si dos PR afectan lo mismo, integra primero uno y prueba el segundo con la nueva `main`. [Pasos de sincronización](docs/odd-workflow.md#si-otro-pr-entra-en-main-mientras-trabajas).

### Cómo evitar cambios accidentales en main

Haz los commits en la rama de tu actividad. Este repositorio incluye dos controles locales de Git que impiden confirmar cambios en `main` y enviar a `main` desde cualquier rama. Cuando tengas esta versión, ejecuta desde la raíz del clon (en Windows, usa Git Bash).

```sh
sh scripts/activar-controles-git.sh
```

El instalador confirma la activación y copia las dos comprobaciones al directorio interno del clon para que sigan presentes al cambiar de rama. Se puede volver a ejecutar. Si detecta un control personalizado en uso, indica qué revisar antes de combinarlo con los de FindIt.

GitHub mantiene desactivado el merge automático. El plan actual del repositorio privado no admite bloquear en el servidor un push directo o un merge sin aprobación. Los controles locales se ejecutan en cada clon donde se activaron. Antes de integrar desde la web, comprueba la aprobación independiente y las pruebas en el PR. [Regla en Jira](https://nildajob01.atlassian.net/browse/FIND-19).

El supervisor puede seguir cada entrega desde **FIND-35**. El índice final enlaza el tablero, la versión presentada y, por integrante, su tarea, PR, revisión y prueba. El acceso al repositorio privado se comprueba con la cuenta que identifique el equipo. [Entrega final](https://nildajob01.atlassian.net/browse/FIND-35).

### Qué dejar en la tarjeta para cerrarla y defenderla

Copia estas líneas en un comentario de cierre y complétalas con el resultado de tu actividad. Usa cuentas y objetos ficticios en capturas y demostraciones.

- **Mi aporte** — Qué entregué y qué decisión puedo explicar.
- **Entregable** — Enlace al PR integrado, diseño, documento o configuración verificable.
- **Comprobación** — Pasos, resultado esperado, resultado obtenido y evidencia (captura, video breve o registro).
- **Revisión y apoyo** — Quién revisó, qué observaciones se resolvieron y qué apoyo recibí, si correspondía.

**Ejemplo para FIND-27.** Con una cuenta de estudiante, envía un reporte de prueba y comprueba que se guarda como pendiente y queda fuera del catálogo público. Adjunta el PR y la evidencia de los casos que pide la tarjeta. En la exposición, muestra el formulario, explica cómo validaste los campos y reproduce uno de esos casos.

## Preparación del entorno

Acepta la invitación de GitHub y clona el repositorio desde **Code**. Revisa [AGENTS.md](AGENTS.md), los [requisitos](docs/requirements.md) y las [decisiones del equipo](docs/decisions.md).

### Conectar React a findit-dev (FIND-25)

1. Desde un clon limpio de la rama del PR, ejecuta `npm ci` y `cp .env.example .env.local`.
2. Completa `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` con la URL y la clave **publicable** de findit-dev. Mantén la plantilla vacía. Git ignora el archivo local.
3. Ejecuta `npm run dev`, abre la URL de Vite e ingresa con un estudiante de prueba activo. En **Home**, el catálogo muestra los avisos que devuelve `findit_catalog`. Una respuesta vacía muestra «Todavía no hay avisos publicados».
4. En las herramientas del navegador, abre Red, filtra por `findit_catalog` y comprueba el estado **200**. Bloquea solo esa solicitud y vuelve a enfocar la pestaña. Debe aparecer «No se pudo cargar el catálogo». Desbloquéala y pulsa **Reintentar carga** para comprobar que el catálogo vuelve a responder.

Con ambas variables vacías se abre la demostración con datos ficticios. Si solo completas una, se muestra el aviso de configuración incompleta. Reinicia Vite cuando cambies el archivo.

Para repetir la prueba automatizada, configura `FINDIT_TEST_EMAIL_A` y `FINDIT_TEST_PASSWORD_A` en el entorno local del proceso con una cuenta de prueba activa. Ejecuta `npx playwright install chromium` la primera vez y luego `npm run test:find25`. La prueba consulta el catálogo, simula la interrupción en el navegador y restablece la lectura. Adjunta el resultado a Jira omitiendo valores de entorno, tokens y encabezados de solicitudes.

## Documentación

- [Requisitos](docs/requirements.md)
- [Arquitectura](docs/architecture.md)
- [Modelo de datos](docs/database.md)
- [Reglas de negocio](docs/business-rules.md)
- [Flujo ODD, Jira y GitHub](docs/odd-workflow.md)
- [Decisiones del equipo](docs/decisions.md)
