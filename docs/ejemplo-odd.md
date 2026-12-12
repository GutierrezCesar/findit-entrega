# FIND-18 · Caso real de uso de ODD

El equipo necesitaba que un compañero pudiera usar la guía del repositorio para determinar el alcance de una tarea antes de editar. El caso fue [FIND-17](https://nildajob01.atlassian.net/browse/FIND-17).

1. **Autorización.** César pidió avanzar las actividades independientes hasta el PR. La aprobación humana y la integración quedaron fuera de la ejecución.
2. **Exploración.** Se compararon la descripción de FIND-17, el README y AGENTS.md. La guía mencionaba T01 sin enlazar la decisión y omitía las comprobaciones específicas para migraciones y cambios de permisos.
3. **Decisión y alcance.** Se consultó la referencia FIND-12 indicada en Jira. Se clasificó el cambio como documental y se limitó la edición a AGENTS.md, desde una rama propia basada en main.
4. **Implementación.** Se añadió una prueba de lectura para un compañero y se describieron las comprobaciones esperadas para las tareas que cambien el esquema o los permisos.
5. **Prueba reproducible.** En un clon que tenga la rama publicada, ejecutar `git show --format= --name-only 0c360a6` y `git diff --check 0c360a6^ 0c360a6`. Se espera un único archivo, AGENTS.md, y salida vacía en el segundo comando.
6. **Revisión.** El [PR de FIND-17](https://github.com/GutierrezCesar/findit/pull/2) contiene el cambio y el ejercicio. Al abrirlo se solicitó revisión a Peluchina. La validación por un compañero se registra en FIND-17 cuando la realice.
