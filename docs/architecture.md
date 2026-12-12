# Arquitectura propuesta de FindIt

Este documento presenta la arquitectura técnica propuesta para el recorrido estudiantil de FIND-15. Es una propuesta basada en el prototipo Figma, no una decisión aprobada ni una implementación. Las diferencias con el README y las reglas actuales se conservan explícitamente hasta su validación por el equipo en T01/T03.

## Recorrido propuesto

```mermaid
flowchart TB
    U[Estudiante] --> UI[React + Vite<br/>Registro, acceso y navegación]
    UI --> AUTH[Supabase Auth]
    AUTH --> PROFILES[(PostgreSQL<br/>profiles)]

    U --> FORM[Formulario de publicación]
    FORM --> VALID[Validación en React]
    VALID -->|foto opcional| STORAGE[Supabase Storage<br/>report-photos]
    VALID --> REPORTS[(PostgreSQL<br/>reports)]
    STORAGE -->|ruta de archivo| REPORTS

    REPORTS --> CATALOG[Catálogo y detalle]
    CATALOG --> FILTERS[Filtros: tipo, categoría y ubicación]
    CATALOG --> MATCH[Consulta de objetos similares]
    MATCH --> REPORTS

    CATALOG --> CONV[(PostgreSQL<br/>conversations)]
    CONV --> MSG[(PostgreSQL<br/>messages)]
    MSG --> CHAT[Chat privado]
    CHAT --> DEL[Confirmación Lo entregué]
    CHAT --> REC[Confirmación Lo recibí]
    DEL --> CONF[(delivery_confirmations)]
    REC --> CONF
    CONF --> RPC[Operación transaccional propuesta]
    RPC -->|ambas confirmaciones válidas| RECOVERED[reports.status = RECOVERED]

    CHAT --> MSG_INC[Reporte de mensaje]
    UI --> TECH_INC[Reporte técnico]
    MSG_INC --> INCIDENTS[(PostgreSQL<br/>incidents)]
    TECH_INC --> INCIDENTS
    INCIDENTS --> COMMITTEE[Atención del comité<br/>permisos pendientes]

    AUTH -. identidad autenticada .-> RLS[PostgreSQL RLS]
    RLS -. autorización .-> PROFILES
    RLS -. autorización .-> REPORTS
    RLS -. autorización .-> CONV
    RLS -. autorización .-> MSG
    RLS -. autorización .-> CONF
    RLS -. autorización .-> INCIDENTS
    RLS -. políticas de archivos .-> STORAGE

    ENV[Variables públicas de entorno] --> VERCEL[Vercel<br/>despliegue de React]
    VERCEL --> UI
    ENV --> SUPABASE[Configuración de Supabase]
```

## Responsabilidades

| Componente | Responsabilidad propuesta |
|---|---|
| React + Vite + Tailwind CSS | Interfaz, navegación, validación de formularios, catálogo, filtros, coincidencias, chat y presentación de estados. |
| Supabase Auth | Registro, inicio y cierre de sesión; gestión de la identidad autenticada. |
| PostgreSQL | Perfiles, reportes, conversaciones, mensajes, confirmaciones e incidentes. |
| Row Level Security (RLS) | Autorizar operaciones por usuario y rol; autenticar no equivale a autorizar. |
| Supabase Storage | Fotografías de objetos y evidencia opcional de incidentes, con acceso gobernado por políticas. |
| Función PostgreSQL/RPC | Coordinar de forma transaccional las confirmaciones y el cambio final a recuperado. |
| Vercel | Construir y alojar la aplicación React. |

La clave pública de Supabase puede estar en el cliente. Una clave `service_role` u otro secreto privilegiado nunca debe exponerse en el navegador. Las políticas RLS y Storage se documentan como requisitos de arquitectura; **no se crean ni configuran en este entregable**.

## Diferencias que quedan abiertas

El recorrido Figma/FIND-15 propone publicación inmediata, chat privado dentro de la aplicación y recuperación después de dos confirmaciones individuales. En cambio, el [README](../README.md), [Reglas de negocio](business-rules.md), [Requisitos](requirements.md), [Decisiones del equipo](decisions.md) y [Modelo de datos](database.md) describen aprobación previa, reclamos por el canal institucional y recuperación marcada por un administrador.

Este diagrama representa solo el flujo propuesto por FIND-15; no reemplaza esas decisiones existentes. También se deben conciliar los estados `PUBLISHED`/`RECOVERED` propuestos aquí con `pendiente`/`aprobado`/`rechazado`/`recuperado` de `docs/database.md`. La diferencia está desarrollada en [Contrato de datos](data-contract.md#compatibilidad-y-decisiones-pendientes).

## Límites de este entregable

- No se implementan pantallas, autenticación, tablas, migraciones, funciones RPC ni políticas RLS/Storage.
- Los valores del contrato son propuestas derivadas del documento FIND-15; las decisiones pendientes siguen sujetas a aprobación en T01/T03.
- El diagrama no acredita que las integraciones o controles de seguridad ya existan.
