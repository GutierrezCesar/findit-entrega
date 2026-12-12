# Frontend de FindIt

Este documento reúne las convenciones que se aplican al frontend. Para reglas de producto y contratos, consultar los [requisitos](requirements.md), las [reglas de negocio](business-rules.md) y el [modelo de datos](database.md). El flujo de revisión y la evidencia se describen en [ODD](odd-workflow.md).

## Arquitectura por funcionalidades

- `src/App.jsx` resuelve las rutas por hash y entrega la sesión y los parámetros a la página correspondiente.
- `src/features/` agrupa por funcionalidad el código específico del dominio, como las reglas de usuarios, la validación de reportes y el manejo de fotos.
- `src/pages/` compone las vistas de cada ruta, conecta las acciones del usuario con la funcionalidad y presenta los estados de carga, vacío y error.
- `src/layouts/` define la estructura de cada área, incluida su cabecera, navegación y espacio para el contenido de las páginas.
- `src/components/` contiene piezas de interfaz que se reutilizan entre vistas, como los campos de formulario, los iconos y las tarjetas de avisos.

Las reglas de negocio reciben el adaptador como dependencia. En [usuarios](../src/features/usuarios/usuarios.js), la lógica coordina las operaciones y las confirmaciones. Los adaptadores [ficticio](../src/features/usuarios/adaptador-ficticio.js) y [Supabase](../src/features/usuarios/adaptador-supabase.js) implementan el acceso a datos. Mantén ese acceso fuera de los layouts y los componentes visuales. Propaga los fallos del adaptador para que la página pueda distinguirlos de un resultado vacío.

## Ubicación de las pruebas

- Coloca las pruebas unitarias junto al código de la funcionalidad, como `usuarios.test.js` en `src/features/usuarios/`. El repositorio también conserva casos existentes con extensión `.test.mjs`.
- Ubica las pruebas de integración del frontend y de navegador en `tests/`, agrupadas por funcionalidad. Las regresiones de navegación de usuarios están en `tests/usuarios/`.
- Ubica las pruebas de base de datos y las comprobaciones del backend Supabase en `supabase/tests/`. Las pruebas de integridad, permisos y concurrencia requieren Supabase local. Las pruebas del manejador de recuperación simulan Auth y se ejecutan con Node.

## Componentes compartidos

Antes de crear una pieza visual, revisa los componentes y layouts compartidos. Reutiliza sus props y variantes existentes y conserva en cada funcionalidad el código que solo necesita esa área.

| Componente | Props | Uso |
| --- | --- | --- |
| [`Brand`](../src/components/Brand.jsx) | `href` (por defecto `#/role`), `className` | Enlace de marca. Proporciona el destino del área que lo contiene. |
| [`Icon`](../src/components/Icon.jsx) | `name`, `size` (20), `strokeWidth` (1.8) | Iconografía SVG con `currentColor`. El icono es decorativo. El botón o enlace que lo contiene aporta el nombre accesible. |
| [`Field`](../src/components/Field.jsx) | `id`, `label`, `hint` opcional, `as` (`input`, `textarea`, `select`), `children` para opciones y props nativas del control | Conserva un `id` único. Añade el icono de búsqueda desde el contenedor sin cambiar todos los campos de la aplicación. |
| [`AuthShell`](../src/components/AuthShell.jsx) | `children`, `className` | Estructura compartida de acceso. Usa una clase de variante para estilos limitados al ingreso administrativo. |
| [`AppLayout`](../src/layouts/AppLayout.jsx) y [`Navigation`](../src/components/Navigation.jsx) | `activeRoute`; el layout recibe además `children` | Estructura y navegación del área estudiantil. |
| [`ReportCard`](../src/components/ReportCard.jsx) | `item`, `variant` (`catalog` por defecto), `onViewProfile` opcional | Tarjeta de avisos. Las variantes existentes se eligen según la vista de catálogo, historial, búsqueda o coincidencias. |
| [`AdminLayout`](../src/layouts/AdminLayout.jsx) | `children`, `navigation`, `onSignOut` opcional | Contiene cabecera, área principal y sidebar. Conserva el estado de colapso mientras el layout sigue montado. Un arreglo vacío de navegación sirve para una pantalla sin menú. |
| [`AdminSidebar`](../src/layouts/AdminSidebar.jsx) | `navigation`, `collapsed` (opcional), `onToggle` (escritorio), `onClose` y `onSelect` (drawer), `onSignOut` (opcional) | Un solo menú para ambas vistas. Los enlaces conservan su nombre accesible al colapsar y muestran una etiqueta visual con puntero o foco. |

## Reutilizar el layout administrativo

Entrega a `AdminLayout` los enlaces autorizados para el área y la página como `children`. Cada opción tiene `href`, `label`, `icon` y `current`. Usa `page` en la ruta exacta y `location` cuando la página sea una vista anidada de esa sección. Omite `current` en los demás enlaces. El callback de salida limpia la sesión. El enlace del sidebar vuelve a `#/role`.

```jsx
const navigation = [{
  href: '#/admin/usuarios',
  label: 'Registro',
  icon: 'cap',
  current: profileId ? 'location' : 'page',
}]

return (
  <AdminLayout navigation={navigation} onSignOut={cerrarSesion}>
    <Field id="buscar-estudiantes" label="Buscar estudiantes" type="search"
      value={query} onChange={(event) => setQuery(event.target.value)} />
  </AdminLayout>
)
```

Para una funcionalidad futura, añade su enlace a la configuración cuando su ruta exista y pasa su propia vista al layout. El layout ya monta `AdminSidebar`, por lo que la página normalmente solo necesita importar `AdminLayout`. Si se compone otro contenedor administrativo, puede reutilizar `AdminSidebar` con su propio estado y callback de colapso. La sesión y los permisos se resuelven fuera de ambos componentes.

## Tokens, estilos y responsive

- [`src/index.css`](../src/index.css) contiene los estilos base y del área estudiantil. [`src/layouts/admin.css`](../src/layouts/admin.css) acota sus tokens a `.admin-shell` y `.admin-demo-login`. Usa clases con prefijo `admin-` para la nueva presentación administrativa, sin cambiar los selectores compartidos.
- Los **primitivos** son la escala `--admin-violet-50` a `--admin-violet-900`, `--admin-space-*`, `--admin-radius-*`, `--admin-font` (Inter con fuentes de sistema) y `--admin-duration` (170 ms). Los **semánticos** expresan el uso de cada valor, como `--admin-primary`, `--admin-surface`, `--admin-text-primary`, `--admin-border`, `--admin-control-border`, `--admin-focus`, colores de estado y sombras. Usa estos últimos para fondos, acciones, texto y estados en componentes.
- Conserva el contraste al cambiar un token. El borde del buscador usa `--admin-control-border` para distinguir el control sobre fondo blanco. Los estados de cuenta llevan texto además de color. Mantén el foco visible, el estado deshabilitado y el soporte de `prefers-reduced-motion`.
- La base es móvil. El registro se apila y el botón izquierdo de la cabecera abre el sidebar en un diálogo lateral modal. Se cierra con su botón, Escape, al pulsar el fondo o al elegir un enlace. Mientras esté abierto, el fondo queda inactivo y sin scroll. El foco comienza en **Cerrar menú**, recorre el drawer y vuelve al botón que lo abrió al cerrar. La cuenta y **Cerrar sesión** están al pie del sidebar.
- Desde `42rem` el registro usa columnas. Desde `56rem` el mismo sidebar se muestra en el grid de escritorio con **14rem** o **4,5rem** en modo compacto. El layout controla la transición y descarta el drawer al pasar a escritorio. Mantén el punto de corte de `AdminLayout` alineado con el CSS. Revisa 320, 390, 768, 1024 y 1440 px al cambiar la estructura.

## FIND-37 y Supabase

La entrada **Administrador** usa el cliente compartido de FIND-27 y el mismo ciclo de restauración y observación de sesión que el área estudiantil. `role=admin` selecciona el formulario de acceso. Una consulta autorizada en el servidor habilita la vista administrativa y cada operación vuelve a comprobar los permisos. El adaptador ficticio se inyecta en el arnés de navegador. La aplicación no abre rutas administrativas con la demo. El [contrato administrativo](../supabase/FIND-37.md#integración-con-la-sesión-real) documenta la conexión y sus dependencias.

### Navegación y escrituras

El layout, la búsqueda y el adaptador se conservan durante la sesión. La confirmación y sus mensajes pertenecen a cada visita al registro, ficha o incidente. Cambiar de vista con el historial descarta la confirmación pendiente. Una suspensión ya enviada puede terminar después de navegar. Si se confirma, la vista activa vuelve a consultar sus propios datos. Los mensajes y errores de la vista abandonada se descartan.

Para ejecutar las regresiones, inicia `npm run dev` y abre [la página de pruebas](../tests/usuarios/pruebas-navegacion.html) en la URL local de Vite, con la ruta `/tests/usuarios/pruebas-navegacion.html`. Emplea un adaptador ficticio con escrituras controladas y debe mostrar tres casos correctos. La página queda fuera del build de producción.

## FIND-38

La ruta `#/admin/estadisticas` comparte el acceso de comité, el cliente de Supabase y la configuración de navegación con Registro. La página usa `AdminLayout`, los tokens administrativos y [estilos acotados a estadísticas](../src/features/estadisticas/estadisticas.css). Las tarjetas y los gráficos se apilan en móvil. Cada gráfico muestra también sus valores y etiquetas.

El selector arranca en el mes vigente en Lima. La comparación usa el mes calendario anterior. La distribución incluye las publicaciones perdidas y encontradas del periodo vigente. Las recuperaciones aparecen en la tarjeta y en la comparación mensual según la fecha del evento. Los ceros se muestran solo tras una consulta válida. Consulta el [contrato Supabase y los comandos de prueba](../supabase/FIND-38.md).

## FIND-42 · Restablecimiento desde el correo del comité

Configurar `FINDIT_RECOVERY_REDIRECT_URL` en la función existente y la misma URL exacta permitida en Auth: `<origen>/?recovery=1` (por ejemplo, `http://127.0.0.1:4243/?recovery=1` en local). El marcador usa la consulta porque Auth entrega las credenciales en el fragmento y reemplaza las rutas por hash. No usar `#/restablecer` como URL de retorno del correo. La configuración remota requiere una operación independiente; este cambio no la modifica.

`App` captura y limpia el fragmento antes de crear un cliente. La pantalla usa un cliente Auth exclusivo en memoria, sin persistencia, refresco automático ni detección automática de URL. No reutiliza la sesión guardada ni recibe cambios de cuenta de otra pestaña. Una visita sin credenciales, un enlace vencido o uno ya utilizado muestra instrucciones para solicitar otro correo. Recargar la página tras limpiar el fragmento también requiere un nuevo enlace.

El formulario exige al menos ocho caracteres y confirmación coincidente. Envía únicamente `updateUser({ password })`, conserva el formulario ante fallos temporales y bloquea envíos duplicados. Tras guardar, cierra la sesión temporal y permite regresar al ingreso. No modifica `profiles`: una cuenta suspendida continúa suspendida y sin acceso privado.

```sh
node --test src/features/auth/recuperacion.test.js
npx playwright test --config tests/recuperacion/integracion.config.mjs
```

La suite intercepta Auth y comprueba web (1440 px), móvil (390 px), confirmación, reintento, enlaces inválidos, cierre temporal, aislamiento de otra sesión y acceso suspendido. Para comprobar el transporte real, usar Supabase descartable con Mailpit y la función local: solicitar el correo como comité, abrir el enlace recibido, guardar, volver al ingreso y comprobar que la contraseña anterior falla, la nueva funciona y `access_status` sigue en `SUSPENDED`. Abrir nuevamente el enlace debe mostrar «Enlace no disponible».

### Correcciones de revisión FIND-42 (PR #28)

La validación rechaza JWT sin `exp` numérico o vencidos antes de llamar a `setSession`. El transporte del cliente temporal también bloquea `grant_type=refresh_token`, cubriendo una expiración dentro del SDK. Auth sigue verificando el JWT y la sesión en el servidor; la decodificación local no autoriza por sí sola.

El cierre conserva el JWT solo en memoria mientras queda una revocación pendiente. Si el primer `signOut({ scope: 'local' })` devuelve 503 después de borrar la sesión local, volver al ingreso envía realmente `auth.admin.signOut(jwt, 'local')`. Solo `session_not_found` (o su conversión por el SDK a `AuthSessionMissingError` durante el reintento) confirma un cierre ya completado. Otros 401/403 y fallos de red o 5xx mantienen el aviso y permiten reintentar; un JWT que vence durante el reintento no se renueva ni se presenta como revocado. Ninguna operación cambia `profiles` ni cierra sesiones de otros dispositivos. Las capturas automatizadas usan `test.info().outputPath`.

Para repetir el arnés real, usar únicamente Supabase descartable `find42-local-cesar` con Auth en `127.0.0.1:57421`, base en 57422 y retorno permitido `http://127.0.0.1:4243/?recovery=1`. Exportar su estado JSON a un archivo temporal fuera del repositorio y arrancar Vite en 4243 con sus variables publicables. El arnés crea cuentas ficticias y requiere Docker local; nunca usarlo contra un proyecto compartido.

```sh
FIND42_LOCAL_STATUS=/ruta/temporal/status.json node tests/recuperacion/auth-local.mjs
```

Validación del 11-12-2026: 99 pruebas Node correctas (funcionalidades y migraciones FIND-26), 16 pruebas de navegador correctas (ocho por tamaño), lint correcto y build correcto, con el aviso existente de bundle superior a 500 kB. Auth real a 1440 y 390 px rechaza un JWT firmado vencido sin renovar, rechaza el correo reutilizado y el callback revocado, conserva la sesión remota tras un 503 controlado y elimina efectivamente la fila de `auth.sessions` tras reintentar. También se pierde deliberadamente la respuesta después de que Auth revoque: el reintento reconoce la sesión ya inexistente y vuelve al ingreso. Después del cierre, el refresh token falla; la contraseña anterior falla, la nueva permite autenticarse y el perfil permanece `SUSPENDED`.

Las suites previas mantienen los mismos cinco fallos en la base `83d5d32` y la rama. FIND-26: 19 correctas y 3 fallidas; usuarios: 1 correcta y 2 fallidas. Comparación de `/private/tmp/find42-base-auth.log`, `find42-base-usuarios.log`, `find42-branch-auth.log` y `find42-branch-usuarios.log`:

| Prueba preexistente | Error observado en base y rama |
| --- | --- |
| `inicia sesión con credenciales válidas` | No aparece el encabezado `Home` dentro de 5000 ms. |
| `ignora rol ADMIN manipulado en metadatos cuando el perfil dice STUDENT` | No aparece el encabezado `Home` dentro de 5000 ms. |
| `restaura una sesión válida después de recargar` | No aparece el encabezado `Home` dentro de 5000 ms. |
| `una sesión que el servidor deniega no abre el registro` | Espera `findit_admin_search_students` con consulta vacía, límite 1 y offset 0; recibe `findit_current_profile` con `{}`. |
| `el comité consulta, suspende, solicita recuperación y cierra la sesión` | El adaptador lanza `Operación inesperada: findit_current_profile`; no aparece `Registro de estudiantes`. |

## Despliegue y pruebas de aceptación

| Actividad | Evidencia disponible | Pendiente |
| --- | --- | --- |
| [FIND-34](https://nildajob01.atlassian.net/browse/FIND-34) | [Versión de Vercel](https://project-u01er.vercel.app/) verificada en el commit `0c9eda3`, con el PR #27 integrado. | Registrar en Jira la URL y el commit usados para la aceptación final, junto con la evidencia del recorrido. |
| [FIND-39](https://nildajob01.atlassian.net/browse/FIND-39) | La [matriz de GitHub](https://github.com/GutierrezCesar/findit/blob/feat/FIND-39-matriz-pruebas/docs/find-39-matriz-pruebas.md) define 19 casos. El [informe de FIND-32](find-32-evidencia-devolucion.md#validación-en-findit-dev) recoge la devolución validada en la base de datos y desde la aplicación local conectada a findit-dev. | Completar los resultados de aceptación con el commit, la URL y la evidencia de cada caso. Incluir CA-10 en Vercel y repetir los casos afectados por correcciones. |
| [FIND-29](https://nildajob01.atlassian.net/browse/FIND-29) | Elissa registró la prueba manual de búsqueda en findit-dev y adjuntó evidencia del caso sin coincidencias. | Completar la revisión del [PR #25](https://github.com/GutierrezCesar/findit/pull/25) y repetir la búsqueda en la versión publicada como parte de FIND-39. |
| [FIND-36](https://nildajob01.atlassian.net/browse/FIND-36) | La tarjeta sigue en pruebas. | Consolidar la evidencia de dos sesiones sobre el historial propio, el estado Recuperado y la denegación del acceso al historial ajeno. |

### Validación de la recuperación en findit-dev

El [PR #28](https://github.com/GutierrezCesar/findit/pull/28) se integró en `main` con el commit `af5a6e2`. Nilda validó la versión `663ac7d` en el [entorno de pruebas de Vercel](https://findit-git-codex-find-42-restab-7c4cd5-cesars-projects-43ccbda0.vercel.app/) conectado a findit-dev. La función `findit-admin-recovery` usa el origen autorizado del entorno de pruebas y la ruta de retorno `/?recovery=1`, también autorizada en Supabase Auth.

- **Cuenta activa.** Pasaron las 11 comprobaciones. El correo llegó, el enlace permitió cambiar la contraseña y la nueva permitió entrar a Inicio. La contraseña anterior fue rechazada y la cuenta conservó su estado.
- **Cuenta suspendida.** El correo llegó y se pudo cambiar la contraseña. El acceso estudiantil siguió bloqueado y el registro administrativo conservó el estado Suspendida. Con una sesión previa del comité, el navegador regresó al panel administrativo.

La evidencia quedó en [FIND-37](https://nildajob01.atlassian.net/browse/FIND-37) y [FIND-42](https://nildajob01.atlassian.net/browse/FIND-42). FIND-42 quedó en Listo.
