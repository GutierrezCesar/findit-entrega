# FIND-25 · Conectar React a findit-dev y comprobar una lectura real

- Responsable: Elissa
- Reportó: Nilda
- Estado: Listo
- Tipo: Subtask
- Tarea principal: FIND-11

## Descripción

Entrada. Usar la base web de FIND-40, el entorno creado en FIND-20 y una consulta permitida por FIND-23. Mientras llegan, definir el adaptador con el contrato y los datos ficticios de FIND-15.

Configurar un cliente compartido de Supabase y leer VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY desde .env.local. En .env.example incluir únicamente los nombres y ejemplos vacíos. Documentar el arranque y el comportamiento esperado si falta configuración o falla la red.

Cierre. Desde un clon limpio, otra persona copia la plantilla, configura valores públicos y demuestra una lectura real y un fallo controlado. Adjuntar PR y pasos reproducibles. Comprobar que el código del navegador, los logs y la evidencia excluyen credenciales privilegiadas.

Para entregar el cambio, aplica FIND-19. Trabaja en tu rama, enlaza el PR y adjunta las pruebas. Tras la aprobación independiente de la última versión y la resolución de observaciones, cualquier integrante con escritura puede integrar. Quien lo haga avisa en Jira y al equipo con el PR, el commit y la parte afectada.

## Comentarios

**César Gutierrez · 04/Dec/26 10:12 AM**

La base ejecutable se prepara en FIND-40. Usar VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY en .env.local. Entregar en el README los pasos de arranque y probar una lectura permitida en findit-dev desde un clon limpio.

**César Gutierrez · 08/Dec/26 11:52 AM**

La entrega de FIND-25 para revisión es el PR #18 de Elissa. El PR #19 de César quedó cerrado sin integrar. La validación de cierre corresponde a la versión final del PR de Elissa: [https://github.com/GutierrezCesar/findit/pull/18](https://github.com/GutierrezCesar/findit/pull/18)

**Elissa · 08/Dec/26 1:16 PM**

*Actualización FIND-25 – Integración y validaciones*

Se incorporaron los cambios de integración desarrollados por el compañero en la rama {{codex/FIND-25-conexion-supabase}}.

*Actividades realizadas:*

* Se integró la conexión compartida de Supabase.
* Se adaptó la lectura del catálogo en el flujo de la aplicación.
* Se incorporaron estados de carga, error y reintento.
* Se añadieron pruebas automatizadas.

*Validaciones locales:*

* Pruebas unitarias: 28/28 aprobadas.
* ESLint: sin errores.
* Build: exitoso.

*Pull Request:* #18 – actualizado y enviado para revisión.

*Pendiente:* validar la prueba de integración FIND-25 en un entorno seguro, evitando ejecutar pruebas contra producción sin autorización.

Se solicita revisión del PR por parte del responsable.

**César Gutierrez · 08/Dec/26 6:51 PM**

Validé el PR #18 (commit b7fa33e) desde un clon limpio, en Chromium, con una cuenta de estudiante de findit-dev.

# Inicié sesión y abrí Home. La consulta findit_catalog respondió HTTP 200 y los 6 avisos aparecieron en pantalla.
# Interrumpí la conexión del navegador con esa consulta. Home mostró «No se pudo cargar el catálogo».
# Restablecí la conexión y pulsé «Reintentar carga». La consulta respondió HTTP 200, desapareció el error y volvieron los mismos 6 avisos. Verifiqué que coincidieran los identificadores y los títulos visibles.

Para repetir la prueba, usar un clon del commit indicado, seguir la configuración de FIND-25 en el README y ejecutar npm ci y npm run test:find25 con un estudiante de prueba.

Aprobación en GitHub: [https://github.com/GutierrezCesar/findit/pull/18#pullrequestreview-6251629605](https://github.com/GutierrezCesar/findit/pull/18#pullrequestreview-6251629605)


## Adjuntos

Sin adjuntos en la exportación.
