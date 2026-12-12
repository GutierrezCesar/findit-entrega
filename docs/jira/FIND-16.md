# FIND-16 · Verificar el acceso de los cuatro al repositorio y al PR de prueba

- Responsable: César Gutierrez
- Reportó: Nilda
- Estado: Listo
- Tipo: Subtask
- Tarea principal: FIND-8

## Descripción

Entregable. Comprobar el acceso al repositorio privado GutierrezCesar/findit con la cuenta GitHub individual de cada integrante. Usar el repositorio ya creado y registrar aceptación o invitación pendiente por persona.

Cada integrante acepta el acceso, clona el proyecto y localiza la rama principal y el PR de prueba. Al preparar su actividad crea una rama propia y comprueba que puede publicarla. Verificar quién puede revisar y quién realiza el merge según FIND-19. Identificar al supervisor antes de compartir acceso privado.

Cierre. Los cuatro pueden clonar y abrir un PR. Registrar las cuentas verificadas y el enlace al piloto. Documentar si GitHub permite imponer revisiones en main con el plan contratado y cómo se activa la protección local contra push accidental.

Prueba del control local. En un clon de prueba activar el hook según el README de la rama que lo incluye. Confirmar que rechaza un destino refs/heads/main y permite la rama de la tarjeta. Adjuntar el resultado, aclarando que una operación desde la web requiere el acuerdo de revisión de FIND-19.

## Comentarios

**César Gutierrez · 04/Dec/26 10:11 AM**

Usar el repositorio privado ya creado. Comprobar que los cuatro pueden clonarlo y que los demás integrantes aparecen como posibles revisores del PR. Registrar el acceso de supervisión acordado y la cuenta verificada cuando se identifique. Conservar en Jira los enlaces a GitHub y al PR piloto.

**César Gutierrez · 04/Dec/26 10:50 AM**

Avance al 4 de diciembre de 2026. El repositorio privado GutierrezCesar/findit ya existe y se enviaron las tres invitaciones de colaboración. GitHub muestra las tres pendientes y a César como único integrante con acceso activo.

Después del sorteo, empieza por comprobar qué invitaciones se aceptaron. Pide a cada integrante que, con su propia cuenta, clone el repositorio, abra el PR piloto y publique la rama de su actividad. Cuando tenga la versión de la guía que incluye el instalador, podrá activar los controles locales con sh scripts/activar-controles-git.sh.

Deja aquí la cuenta verificada de cada integrante y el resultado de la prueba. Enlaza la rama o el PR que sirvió de evidencia. La revisión y el merge del piloto se siguen en FIND-19.

Repositorio del equipo
[https://github.com/GutierrezCesar/findit](https://github.com/GutierrezCesar/findit)

**Nilda · 05/Dec/26 9:05 PM**

Pude abrir el PR #1 con mi usuario @Nilperalta

**César Gutierrez · 06/Dec/26 6:47 PM**

Evidencia de cierre del piloto. Nilda confirmó que abrió el PR #1 con @Nilperalta. En un clon y remoto temporales de la versión 73eaeb8, el instalador activó los controles: commit y push en la rama de actividad correctos; commit y push directo a main bloqueados. main conservó el commit original. El seguimiento de los cuatro accesos continúa en FIND-8. PR piloto: [https://github.com/GutierrezCesar/findit/pull/1](https://github.com/GutierrezCesar/findit/pull/1)


## Adjuntos

Sin adjuntos en la exportación.
