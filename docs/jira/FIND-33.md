# FIND-33 · Instalar FindIt en un celular y abrirla desde su icono

- Responsable: César Gutierrez
- Reportó: César Gutierrez
- Estado: Listo
- Tipo: Task

## Descripción

Entregable. Preparar el manifiesto de la PWA, nombre, iconos, ruta de inicio y modo de presentación. Usar una vista previa HTTPS de FIND-34 y coordinar la navegación con FIND-40. El alcance inicial contempla uso con conexión.

En un navegador móvil compatible abrir la URL, instalar FindIt, cerrar la pestaña y abrir la app desde el icono. Navegar entre catálogo y detalle, volver al inicio y comprobar que la URL también funciona en el navegador de escritorio. Revisar el diseño en pantallas pequeñas.

Cierre. Registrar modelo o tipo de equipo, navegador, URL de la versión y resultado. Adjuntar PR y un video breve o secuencia de capturas desde la instalación hasta el primer reporte visible. Indicar cómo repetir la instalación para FIND-35.

Para entregar el cambio, aplica FIND-19. Trabaja en tu rama, enlaza el PR y adjunta las pruebas. Tras la aprobación independiente de la última versión y la resolución de observaciones, cualquier integrante con escritura puede integrar. Quien lo haga avisa en Jira y al equipo con el PR, el commit y la parte afectada.

Referencia móvil. Mantener logo, colores y separación de estudiante y comité del prototipo aprobado. Probar el acceso desde el icono, Home → publicación → regreso a Home y Chats → lista → conversación. Con cuenta de comité, comprobar Dashboard, registro y estadísticas. El diseño de Figma orienta las pruebas; la evidencia de cierre proviene de la PWA instalada.

Prototipos de referencia: [Inicio web](https://www.figma.com/proto/Ynqxjey3uifCdsue1ow8RJ/FindIt?node-id=157-2&page-id=4%3A2&scaling=scale-down) · [Inicio móvil](https://www.figma.com/proto/Ynqxjey3uifCdsue1ow8RJ/FindIt?node-id=154-2&page-id=5%3A2&scaling=scale-down) · [Dashboard del comité](https://www.figma.com/proto/Ynqxjey3uifCdsue1ow8RJ/FindIt?node-id=29-122&page-id=4%3A2&scaling=scale-down) · [Estadísticas](https://www.figma.com/proto/Ynqxjey3uifCdsue1ow8RJ/FindIt?node-id=29-162&page-id=4%3A2&scaling=scale-down).

## Comentarios

**César Gutierrez · 07/Dec/26 9:49 AM**

Integrado en main: manifiesto e iconos para instalar la PWA. PR [https://github.com/GutierrezCesar/findit/pull/7](https://github.com/GutierrezCesar/findit/pull/7) · Commit de merge 438caaf.

**César Gutierrez · 08/Dec/26 6:21 PM**

El manifiesto y los íconos de FindIt ya están en main (PR #7, commit 438caaf). Estoy esperando que Elissa comparta el enlace de Vercel en FIND-34 para instalar FindIt en mi celular y probar que abre desde su ícono.

[https://nildajob01.atlassian.net/browse/FIND-34](https://nildajob01.atlassian.net/browse/FIND-34)

**César Gutierrez · 09/Dec/26 6:05 PM**

Prueba de la PWA instalada en iPhone desde Safari, 9 de diciembre de 2026. Las 13 capturas adjuntas muestran la apertura desde el ícono, Home con avisos, el detalle y el regreso a Home, y la apertura de una conversación desde Chats.

Con la cuenta de prueba del comité se abrió el registro de cuatro estudiantes, la ficha del estudiante de prueba A y Estadísticas. Para diciembre de 2026 se ven 3 perdidos, 3 encontrados y 0 recuperados, con comparación frente a noviembre. El menú del comité muestra Registro y Estadísticas. Queda pendiente validar el Dashboard separado que pide esta tarjeta.

Versión probada de FIND-34 (866ba23): [https://findit-94851r59z-cesars-projects-43ccbda0.vercel.app/](https://findit-94851r59z-cesars-projects-43ccbda0.vercel.app/) . En escritorio también cargó la pantalla de ingreso. Para repetir la instalación en FIND-35, abrir esa dirección en Safari del iPhone, tocar Compartir y Agregar a la pantalla de inicio, y abrir FindIt desde el ícono.

**César Gutierrez · 09/Dec/26 6:22 PM**

Prueba final en iPhone con la PWA instalada desde Safari. La captura adjunta muestra el Dashboard del comité de diciembre de 2026 con 3 objetos perdidos, 3 encontrados y 0 recuperados. Completa la secuencia de 14 capturas de FIND-33. Versión probada: Preview de FIND-34, commit e9760a6. [https://findit-m9b0dk52r-cesars-projects-43ccbda0.vercel.app/#/admin/dashboard](https://findit-m9b0dk52r-cesars-projects-43ccbda0.vercel.app/#/admin/dashboard)


## Adjuntos

- FIND-33-01-icono-iphone.png · Autor sin identificar en el CSV · 09/Dec/26 5:15 PM
- FIND-33-02-ingreso-desde-icono.png · Autor sin identificar en el CSV · 09/Dec/26 5:15 PM
- FIND-33-03-home-primer-aviso-iphone.png · Autor sin identificar en el CSV · 09/Dec/26 5:32 PM
- FIND-33-04-detalle-Cuaderno16ca3d2e.png · Autor sin identificar en el CSV · 09/Dec/26 5:34 PM
- FIND-33-05-regreso-Home-Cuaderno241ce7b3.png · Autor sin identificar en el CSV · 09/Dec/26 5:34 PM
- FIND-33-06-lista-de-chats-iphone.png · Autor sin identificar en el CSV · 09/Dec/26 5:41 PM
- FIND-33-07-chat-privado-Cuaderno99796ace.png · Autor sin identificar en el CSV · 09/Dec/26 5:41 PM
- FIND-33-08-seleccion-de-perfil-iphone.png · Autor sin identificar en el CSV · 09/Dec/26 5:42 PM
- FIND-33-09-acceso-al-comite-denegado-iphone.png · Autor sin identificar en el CSV · 09/Dec/26 5:42 PM
- FIND-33-10-registro-estudiantes-comite-iphone.png · Autor sin identificar en el CSV · 09/Dec/26 6:02 PM
- FIND-33-11-estadisticas-diciembre-iphone.png · Autor sin identificar en el CSV · 09/Dec/26 6:04 PM
- FIND-33-12-menu-del-comite-iphone.png · Autor sin identificar en el CSV · 09/Dec/26 6:04 PM
- FIND-33-13-ficha-estudiante-prueba-A-iphone.png · Autor sin identificar en el CSV · 09/Dec/26 6:04 PM
- FIND-33-14-dashboard-comite-iphone.png · Autor sin identificar en el CSV · 09/Dec/26 6:21 PM
