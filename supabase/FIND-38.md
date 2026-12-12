# FIND-38 · Estadísticas mensuales

`findit_admin_monthly_statistics(p_month integer, p_year integer)` devuelve dos filas identificadas por `periodo` (`actual` y `anterior`), con `perdidos`, `encontrados` y `recuperados`. Un mes sin actividad devuelve tres ceros. Un periodo inválido devuelve `22023`. Solo el rol de API `authenticated` tiene permiso de ejecución y la función verifica que el perfil de la sesión sea `ADMIN` y `ACTIVE`. Un perfil sin permiso recibe `42501`.

Los intervalos mensuales incluyen el primer instante y excluyen el inicio del mes siguiente. Pérdidas y hallazgos se cuentan por `created_at` y conservan su tipo. Las recuperaciones se cuentan por `recovered_at`, incluso si el aviso se publicó en otro mes. FIND-22 y FIND-23 registran esa fecha con la segunda confirmación. La respuesta solo contiene agregados.

## Decisiones provisionales

El cálculo reproduce [FIND-21](../docs/database.md#estadísticas-mensuales-sesión-administrativa-de-c) con el calendario de `America/Lima` e incluye los avisos fuera del catálogo, como E4. La zona de producción y el ámbito definitivo de avisos restringidos o retirados quedan sujetos al acuerdo del equipo en [FIND-12](https://nildajob01.atlassian.net/browse/FIND-12).

## Dependencias

La migración `20261207000700` reutiliza el ejecutor restringido, la identidad de sesión y las políticas de FIND-23. Se reserva una versión posterior a `20261207000600` de FIND-37 para que puedan coexistir. La RPC también puede probarse con las cinco migraciones de FIND-22/FIND-23 y la de FIND-38 en esta rama.

La interfaz reutiliza el cliente y el acceso administrativo de FIND-37. El [adaptador](../src/features/estadisticas/adaptador-supabase.js) conserva el contrato `consultarTotales({ actual, anterior })`. Supabase deriva el mes anterior del seleccionado. La integración futura de [FIND-25](https://nildajob01.atlassian.net/browse/FIND-25) y [FIND-26](https://nildajob01.atlassian.net/browse/FIND-26) debe conservar ese punto de acceso compartido. Queda pendiente la validación de la entrega desde [FIND-32](https://nildajob01.atlassian.net/browse/FIND-32).

## Pruebas

```powershell
node --test src/features/estadisticas/estadisticas.test.js src/features/estadisticas/adaptador-supabase.test.js
.\node_modules\.bin\playwright.cmd test --config tests/estadisticas/integracion.config.mjs
```

La suite de navegador usa Supabase simulado para probar el periodo, la comparación, los vacíos, el reintento, la denegación y la navegación compartida a 320, 390, 768, 1024 y 1440 px. Con Edge instalado, puedes fijar `$env:FINDIT_TEST_BROWSER_CHANNEL = 'msedge'`.

Para las pruebas SQL, usa un checkout y una base local descartables con el seed habilitado según la [guía local](README.md).

```powershell
supabase start
supabase db reset --local
supabase migration list --local
docker ps --filter "name=supabase_db_" --format "{{.Names}}"
$FindItTestContainer = Read-Host "Nombre del contenedor local de este checkout"
Get-Content -Raw -Encoding utf8 supabase/tests/findit_statistics.sql |
  docker exec -i $FindItTestContainer psql -X -v ON_ERROR_STOP=1 -U postgres -d postgres
$LASTEXITCODE
```

El historial debe mostrar `20261207000100` a `20261207000500` y `20261207000700`, además de `20261207000600` si el checkout ya incluye FIND-37. La prueba debe terminar con `ROLLBACK` y código 0. Comprueba permisos, cambio de año, límites horarios, meses sin datos y la doble confirmación mediante las RPC de entrega con usuarios ficticios. El seed de enero de 2027 debe devolver **2, 2, 1** y diciembre de 2026 **1, 1, 1**. Para la devolución real de la prueba, la recuperación se registra en el mes de ejecución. La primera confirmación conserva el total inicial, la segunda agrega una recuperación sin cambiar los totales por tipo y un reintento conserva el resultado.

Quedan pendientes la reconstrucción en Supabase local, la ejecución SQL con las dos secuencias de versiones y la validación por la API con sesiones Auth reales. Las pruebas Node del adaptador usan un cliente simulado.
