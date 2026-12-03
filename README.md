# Sistema de Encuesta Conexión (Rally Conexión)

Sistema web integral para la aplicación, captura offline/online, monitoreo en tiempo real y administración de encuestas y métricas de eventos y rallies educativos (niveles Media Superior y Superior).

---

## 🏛️ Arquitectura del Sistema

El sistema implementa una arquitectura desacoplada basada en cliente-servidor con sincronización offline-first y comunicación bidireccional en tiempo real:

```
┌─────────────────────────────────────────────────────────────┐
│                 Frontend (React 19 + Vite)                  │
│  - Captura de Encuestas (Estudiantes Media / Superior)      │
│  - Soporte Offline (LocalStorage + Reconexión Automática)   │
│  - Dashboards Administrativos (Ant Design + Recharts)       │
│  - Monitoreo en Tiempo Real (Socket.IO Client)              │
└──────────────────────────────┬──────────────────────────────┘
                               │ HTTP REST / WebSocket
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                  Backend (Node.js + Express)                │
│  - API RESTful (/encuestaconexion/api, rutas modulares)     │
│  - WebSockets (Socket.IO Server en /socket.io)              │
│  - Autenticación y Autorización (JWT + Bcrypt)              │
│  - Transacciones ACID (Pool de conexiones mysql2/promise)   │
└──────────────────────────────┬──────────────────────────────┘
                               │ SQL Queries / Stored Procedures
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                   Base de Datos (MySQL)                     │
│  - Tablas transaccionales de encuestas y respuestas         │
│  - Catálogos de estados, escuelas y carreras (TECNM / MS)   │
│  - Informes de rally por estaciones                         │
│  - Datos generales de asistencia, nubes de palabras y video │
└─────────────────────────────────────────────────────────────┘
```

### Componentes Tecnológicos

1. **Frontend (`/frontend`)**:
   - **Framework/Bundler**: React 19, Vite.
   - **Enrutamiento**: React Router Dom 7 (rutas públicas, protegidas por rol y por flujo de encuesta).
   - **UI & Gráficos**: Ant Design, Recharts, SweetAlert2.
   - **Exportación**: XLSX (Excel) y File-Saver.
   - **Persistencia Offline**: Almacenamiento local mediante `localStorage` con interceptor de evento `window.addEventListener("online")` para reintentar sincronización pendiente sin pérdida de datos.

2. **Backend (`/backend`)**:
   - **Entorno de Ejecución**: Node.js, Express.
   - **Conectividad en Tiempo Real**: Socket.IO adjunto a solicitudes (`req.io`) para emitir eventos instantáneos en métricas en vivo.
   - **Manejo de Base de Datos**: `mysql2/promise` con `createPool` y soporte de transacciones para garantizar la integridad referencial en respuestas múltiples y abiertas.
   - **Seguridad**: JSON Web Tokens (JWT) con expiración y hash seguro de credenciales con `bcrypt`.

---

## ⚙️ ¿Cómo Funciona el Sistema?

### 1. Flujo del Estudiante (Toma de Encuestas)
1. **Acceso**: El usuario accede mediante `/:nivel` (ej. `/media` o `/superior`).
2. **Validación de Encuesta Activa**: El sistema consulta si existe una encuesta activa para dicho nivel (`survey_active_ec`).
3. **Carga Dinámica de Preguntas**: Se obtienen las preguntas (`questions_ec`) y opciones (`options_ec`) correspondientes al nivel del participante. Para preguntas tipo lista desplegable (ej. selección de carrera), se nutre dinámicamente de catálogos como `cat_carreras_tecnm`.
4. **Respuestas Condicionales y Validaciones**: El formulario evalúa reglas jerárquicas (`parent_question_id`, `parent_option_id`, etc.) para mostrar u ocultar preguntas derivadas en función de respuestas previas.
5. **Sincronización Offline-First**:
   - Al finalizar, el formulario intenta enviar las respuestas al endpoint `/api/survey/save`.
   - Si no hay conexión a internet, los datos se almacenan de manera segura en `localStorage` bajo la clave `pendingSurvey`.
   - Tan pronto como se detecta conectividad en el navegador, se realiza la sincronización automática con la base de datos.

### 2. Módulos Administrativos y Paneles de Control
- **Login (`/encuesta/admin/login`)**
- **Panel General (`/admin/general`)**: Dirigido a roles como `DGMCAP` y `Administrador` para registrar y editar métricas de asistencia por entidad federativa, iniciativas, roles y nubes de palabras.
- **Panel DGCT / Informes (`/admin/dgct`)**: Registro y seguimiento del informe del rally por escuela y estado, evaluando métricas por estación (estación 1 a 5), mejoras y contratiempos.
- **Dashboards de Métricas (`/admin/dashboard` y `/admin/consulta`)**:
   - Monitoreo en tiempo real de metas de encuestas alcanzadas vs restantes por entidad y nivel escolar.
   - Desglose por género y por preguntas específicas.
   - Descarga de reportes detallados en Excel y ejecución de procedimientos almacenados para consolidación de métricas.

---

## 🗄️ Tablas de la Base de Datos

El sistema interactúa con las siguientes tablas y vistas:

### 1. Gestión de Encuestas y Preguntas
- **`survey_active_ec`**: Registra los tokens y estados de activación de las encuestas por nivel educativo (`id`, `nombre`, `token`, `nivel`, `estadoId`, `escuelaId`, `isActive`, `createdAt`).
- **`questions_ec`**: Almacena las preguntas del cuestionario (`id`, `texto`, `tipo`, `orden`, `nivel`, `parent_question_id`, `parent_option_id`, `parent_operator`, `parent_value`).
- **`options_ec`**: Opciones de selección asignadas a cada pregunta (`id`, `question_id`, `texto`, `is_exclusive`).

### 2. Registro y Almacenamiento de Respuestas
- **`responses_ec`**: Registro principal de la sesión de encuesta respondida por el participante (`id`, `survey_id`, `state_id`, `nivel`, `school_id`, `session_id`, `created_at`).
- **`answers_ec`**: Detalle de las respuestas específicas asociadas a cada respuesta cabecera (`id`, `response_id`, `question_id`, `option_id`, `valor_texto`, `valor_numero`).

### 3. Informes y Rally
- **`informe_rally_ec`**: Reporte técnico y operativo por escuela y rally (`idinforme`, `idestado`, `idescuela`, `nivel`, `general`, `estacion_1`, `estacion_2`, `estacion_3`, `estacion_4`, `estacion_5`, `contratiempos`, `fecha`, `mejoras`).

### 4. Paneles, Métricas Generales y Actividades
- **`general_data_ec` / `panel_general_ec`**: Registro de asistentes e iniciativas por estado y rol (`id`, `estado_id`, `iniciativa_id`, `rol_id`, `asistentes`).
- **`wordcloud_ec`**: Palabras recolectadas para nubes de palabras interactivas (`id`, `estado_id`, `rol_id`, `palabra`).
- **`video_answers_ec`**: Respuestas recolectadas en dinámicas de video (`id`, `estado_id`, `rol_id`, `respuesta1`, `respuesta2`, `respuesta3`, `respuesta4`).

### 5. Catálogos del Sistema
- **`cat_schools_ec`**: Institutos y escuelas participantes clasificados por entidad y nivel educativo (`id`, `id_entidad`, `entidad`, `nombre_instituto`, `nivel`, `numero_encuestas`).
- **`cat_claves_entidades`**: Catálogo oficial de entidades federativas / estados (`id_entidad`, `entidad_federativa`).
- **`cat_carreras_tecnm`**: Oferta educativa y carreras del Tecnológico Nacional de México (`id_carrera`, `nombre_carrera`, `tipo`, `activo`).
- **`cat_carreras_ms`**: Catálogo de carreras y especialidades de nivel Medio Superior (`activo`).
- **`cat_roles_ec`**: Roles de participantes en los eventos (`id`, `nombre`).
- **`cat_initiatives_ec`**: Iniciativas evaluadas en las actividades.
- **`cat_palabras_ec`**: Catálogo base de palabras filtradas o normalizadas (`id`, `palabra`).

### 6. Usuarios, Autenticación y Procedimientos
- **`usuarios`**: Gestión de usuarios de administración y reseteo de contraseñas (`idusuario`, `correo`, `password`, `idresetpassword`).
- **`view_usuarios_app_perfiles`**: Vista de control de acceso basada en perfiles y aplicaciones.
- **Procedimientos Almacenados**:
  - `sp_reporte_encuesta(estadoId, nivel)`: Generación de reportes consolidados.
  - `get_responses(nivel, stateId)` y `get_responses_multiple(nivel, stateId)`: Extracción estructurada de respuestas para analítica.

---

## 🚀 Despliegue y Ejecución Local

### Variables de Entorno del Backend (`backend/.env`)
```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=mindbuengob
DB_PORT=3306
JWT_SECRET=tu_clave_secreta
```

## Modificar para pruebas en local el front
\src\utils\conexion.js
\src\utils\socket.jsx

### Ejecutar Backend
```bash
cd backend
npm install
npm run dev   # o npm start
```

### Ejecutar Frontend
```bash
cd frontend
npm install
npm run dev
```
Acceder a la aplicación web mediante `http://localhost:5173/encuesta/`.
