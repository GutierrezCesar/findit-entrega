# Flujo ODD, Jira y GitHub

1. **Autorizar y explorar.** Acordar el alcance del agente y revisar la tarjeta, repositorio y documentos.
2. **Resolver incertidumbres.** Registrar las preguntas que cambian el comportamiento y validarlas con el equipo. T01 reúne los acuerdos del MVP.
3. **Definir el trabajo.** Documentar complejidad, entregable, criterio de cierre y evidencia en la tarjeta. Para avanzar en paralelo, usar ejemplos o adaptadores simulados.
4. **Implementar.** Tras el sorteo, mover la tarjeta a **En curso**. Crear una rama por actividad que cambie archivos e incluir la clave real de Jira en la rama, los commits y el título del PR.
5. **Revisar y cerrar.** Cada integrante abre el PR de su actividad y mueve la tarjeta a **En revisión**. César es el revisor principal de los PR de sus compañeros. Cualquiera de los otros dos puede revisar y aprobar sin esperar aviso de César. Si César es el autor, lo revisa uno de los otros tres. Una solicitud de cambios se atiende antes de integrar, aunque otro revisor haya aprobado. En **Pruebas**, registrar lo esperado y lo ocurrido. Con la última versión aprobada, cualquier integrante con escritura puede integrar. Quien integra avisa al equipo y el autor verifica el resultado para pasar a **Listo**.

## PR piloto

FIND-19 y el PR de la guía muestran cómo enlazar el trabajo en ambas direcciones. El equipo actualiza el estado de la tarjeta en Jira. [Tarjeta FIND-19](https://nildajob01.atlassian.net/browse/FIND-19) · [PR de la guía](https://github.com/GutierrezCesar/findit/pull/1).

Para una nueva rama, parte de una copia limpia del repositorio y sustituye la clave y el nombre del ejemplo por los de tu actividad.

```sh
git switch main
git pull --ff-only origin main
git switch -c feat/FIND-27-formulario
```

Después de guardar los cambios en un commit con la clave, sube la rama con `git push -u origin HEAD`. Abre el PR, completa la plantilla de pruebas y solicita la aprobación que corresponde al autor. Para revisar una interfaz, abre la vista previa de la rama, verifica el escenario de la tarjeta y deja el resultado en el PR. Si aún no hay URL de vista previa, usa los pasos de arranque y las capturas adjuntas. Registra la revisión con **Approve** o **Request changes**.

## Si otro PR entra en main mientras trabajas

Guarda tu trabajo en un commit de tu rama antes de sincronizar. Desde **la rama de tu actividad**, comprueba su nombre e incorpora la versión remota actual de `main`.

```sh
git branch --show-current
git status
git fetch origin
git merge origin/main
```

Si Git informa un conflicto, ejecuta `git status` para ver los archivos afectados. Lee las dos versiones con la persona que tocó esas líneas, edita el resultado acordado y quita las marcas del conflicto. Añade cada archivo resuelto con `git add -- ruta/del/archivo` y completa la integración con `git merge --continue`. Para volver al punto anterior a ese intento de merge, usa `git merge --abort` mientras el conflicto siga abierto.

Repite las pruebas de la tarjeta y sube la misma rama con `git push`. Describe qué se resolvió y pide que el revisor apruebe el último commit. Quien vaya a integrar lo indica en el PR y comprueba el destino, la aprobación independiente, las observaciones resueltas y el resultado de las pruebas. Si otro PR modifica los mismos archivos o el mismo contrato de datos, acuerden el orden de integración y prueben el segundo PR sobre la nueva `main`.

## Después del merge

Quien hizo el merge avisa en la tarjeta de Jira y en el canal compartido del equipo. Incluye la clave FIND, el enlace al PR, el commit que llegó a `main`, la parte afectada y la prueba que deberían repetir los compañeros con trabajo relacionado. El autor comprueba el resultado antes de cerrar la actividad.

Si terminaste tu actividad, con el árbol de trabajo limpio pasa a `main` y ejecuta `git pull --ff-only origin main` antes de crear la siguiente rama. Si tienes otra actividad en curso, conserva su rama y sigue los pasos de sincronización anteriores. Si el avance rápido falla en tu `main` local, examina los commits con `git log --oneline --left-right main...origin/main`, conserva cualquier trabajo local en otra rama y resuelve la divergencia con el equipo.
