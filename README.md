# Control de personal · Fase Beta

Plataforma web modular para la gestión, distinción y seguimiento de colaboradores por departamento, turnos y modalidad de trabajo, conectada directamente a **Google Sheets** mediante **Google Apps Script**
![Vista previa google sheets](.https://docs.google.com/spreadsheets/d/1tnbbf0-uupDUrbZvf2bLxIMlhWc1OVLs9BMJepcTjjk/edit?gid=1365007486#gid=1365007486).

---

## Vista Previa

![Vista previa de Control de personal](./captura.png)

---

## Arquitectura y Diagrama de Flujo

```mermaid
flowchart LR
    U[Usuario] --> HUB[Ventana Transversal / Hub]

    HUB -->|Acceso General| ADM[Vista Administrativa General]
    HUB -->|Acceso por Área| DEP[Vista Dedicada por Departamento]

    ADM --> DIR[Directorio, Turnos y Reportes]
    DEP --> DIR

    DIR -->|Lectura / Alta / Edición / Baja| JS[app.js · Lógica y Normalización dd/mm/yyyy]
    JS -->|Respaldo Local| LS[(Almacenamiento del Navegador)]
    JS -->|GET doGet / POST doPost| GAS[Google Apps Script · Code.gs]
    GAS -->|LockService + Validación| GS[(Google Sheets · Control de Personal)]
```

---

## Características Principales

- **Ventana Transversal (Hub):**
  - **Vista Administrativa General:** muestra el total consolidado de la plantilla, la distribución porcentual por departamento y acceso completo a todas las áreas.
  - **Vistas Dedicadas por Departamento:** acceso directo e independiente para `Operations`, `HR`, `Marketing`, `IT` y `Finance`.
- **Modos Claro y Oscuro:** alternancia instantánea desde la barra superior con persistencia de preferencia en el navegador.
- **KPIs Interactivos:** conteo y porcentajes por modalidad (`Office`, `Hybrid`, `Remote`), promedio de horas trabajadas y horas extra acumuladas.
- **Filtros y Búsqueda Combinada:**
  - Búsqueda por `ID Empleado`, nombre completo, departamento, modalidad o fecha.
  - Filtros por modalidad (`Office`, `Hybrid`, `Remote`), turno (`1`, `2`, `3`), distinción de jornada y ordenamiento.
  - Visualización alternable entre **Tabla** y **Tarjetas** con paginación configurable.
- **Gestión de Registros y Ficha de Colaborador:**
  - Alta, edición, vista detallada y eliminación con confirmación.
  - Normalización automática de fechas al formato español `dd/mm/yyyy` y cálculo dinámico de antigüedad.
- **Sincronización Automatizada con Google Sheets:**
  - Lectura automática al iniciar la plataforma, actualización tras cada creación, edición o eliminación, y sincronización periódica cada 30 segundos.
  - Incluye respaldo inicial de registros para pruebas locales cuando aún no se enlaza la URL del Web App.

---

## Estructura del Proyecto

```text
Control-LP/
├── index.html   # Estructura principal (Hub transversal, Directorio, Turnos, Reportes y Modales)
├── styles.css   # Sistema visual (Hanken Grotesk, paleta #3B49DF / #0F172A / #059669 / #64748B, Light & Dark)
├── app.js       # Lógica de vistas, filtros, normalización dd/mm/yyyy y conector fetch hacia Apps Script
├── Code.gs      # Servicio Web App de Google Apps Script (doGet / doPost) enlazado a Google Sheets
├── captura.png  # Captura de pantalla de la interfaz principal
└── README.md    # Documentación y diagrama de flujo del proyecto
```

---

## Modelo de Datos (Google Sheets)

La plataforma opera sobre las columnas estándar de la hoja **Control de Personal**:

| Columna en Sheet | Título en Interfaz | Descripción |
| :--- | :--- | :--- |
| `Employee_ID` | ID Empleado | Identificador único del colaborador |
| `first_name` | Nombre | Primer nombre |
| `middle_name` | Segundo nombre | Inicial o segundo nombre |
| `last_name` | Apellido | Apellido del colaborador |
| `department` | Departamento | `Operations`, `HR`, `Marketing`, `IT`, `Finance` |
| `hours_worked` | Horas trabajadas | Carga horaria semanal registrada |
| `shift_number` | Turno | `1` (07:00-15:30), `2` (15:00-23:30), `3` (23:00-07:00) |
| `hire_date` | Fecha de ingreso | Fecha normalizada en formato `dd/mm/yyyy` |
| `overtime_hours` | Horas extra | Horas adicionales registradas |
| `work_location` | Modalidad | `Office`, `Hybrid`, `Remote` |

---

## Instalación y Conexión con Google Sheets

1. **Desplegar `Code.gs` en Google Apps Script:**
   - Abre tu hoja de Google Sheets y dirígete a **Extensiones → Apps Script**.
   - Copia el contenido de `Code.gs` y guarda el proyecto.
   - Haz clic en **Implementar → Nueva implementación → Aplicación web**.
   - Configura **Ejecutar como:** *Yo* y **Quién tiene acceso:** *Cualquier persona*.
   - Copia la URL generada (`/exec`).

2. **Conectar el Frontend:**
   - Abre `index.html` en tu navegador (o publícalo en GitHub Pages / servidor estático).
   - Haz clic en el ícono de **Configuración (engranaje)** en la barra superior.
   - Pega la URL del Web App y presiona **Guardar y Conectar**.

---

## Seguridad y Buenas Prácticas Aplicadas

- Escapado estricto de HTML en todo renderizado dinámico para prevenir inyección XSS.
- Control de concurrencia en escritura mediante `LockService` dentro de `Code.gs`.
- Validación de tipos, rangos horarios y fechas válidas `dd/mm/yyyy` antes de enviar cambios.