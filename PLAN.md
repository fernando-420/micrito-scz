# PLAN DE TRABAJO – Sistema de Información del Transporte Público (Micrito SCZ)

Autor: Fernando Adriel Montero Casanova
Asignatura: Sistemas de Información I – Entregable final (35 pts)
Entrega: martes 22 / miércoles 23 de diciembre (Moodle)

> Supuesto de trabajo: el sistema gestiona y consulta información de las líneas de micro/micrito
> de Santa Cruz (SCZ). Si tu equipo ya definió otra problemática, solo se cambian los nombres; la estructura sirve igual.

---------------------------------------------------------------------

## 0. REALIDAD DEL TIEMPO (leer primero)

Hoy es 22/12. La entrega es hoy/mañana. Por eso el orden es:
1. **Primero el sistema funcionando** (vale 10+7+5+5 = 27 de 35 pts).
2. **Luego el informe PDF** (4 pts) y **la defensa** (4 pts).
3. Lo que no alcance, se documenta como "alcance futuro". No se inventa nada que no exista.

Reparto sugerido de tiempo (≈ 16–20 h efectivas):

| Bloque | Qué | Horas |
|---|---|---|
| A | Instalar herramientas + repo Git + estructura | 1 |
| B | Base de datos (script + datos de prueba) | 2 |
| C | Backend (API + reglas de negocio) | 4 |
| D | Frontend (pantallas + mapa) | 4 |
| E | Pruebas (mín. 3 casos, con capturas) | 1.5 |
| F | Informe PDF (con diagramas) | 5 |
| G | Ensayo de defensa | 1.5 |

---------------------------------------------------------------------

## 1. DECISIONES TÉCNICAS (propuestas, defendibles)

| Tema | Elección | Por qué (para la defensa) |
|---|---|---|
| Lenguaje/servidor | Node.js + Express | Ya instalado (node 26). Simple, una sola lengua front/back |
| Base de datos | SQLite (archivo `database/micrito.db`) | Sin instalar servidor; el SQL es estándar y migrable a PostgreSQL |
| Arquitectura | Capas: rutas → controladores → servicios (reglas de negocio) → repositorios (SQL) | Separación de responsabilidades (5 pts) |
| Frontend | HTML + CSS + JS (sin framework) + Leaflet (mapa OpenStreetMap) | Rápido, fácil de explicar |
| Autenticación | Sesión/JWT, contraseñas con hash (bcrypt) | Regla de seguridad |
| Control de versiones | Git + GitHub | Obligatorio; commits pequeños y frecuentes |

Faltan en tu PC: **Git** (no detectado). Se instala con: `winget install --id Git.Git -e`

---------------------------------------------------------------------

## 2. PROBLEMÁTICA, OBJETIVOS Y MVP

**Problemática:** los usuarios del transporte público no tienen un lugar único y confiable para consultar
qué líneas existen, por dónde pasan, dónde están las paradas, tarifa y horario; la información circula de boca en boca.

**Objetivo general:** desarrollar un sistema de información web que centralice y permita consultar los datos
de las líneas de transporte público, sus recorridos, paradas, tarifas y horarios.

**Objetivos específicos:**
1. Analizar requerimientos y reglas de negocio del servicio.
2. Diseñar modelos UML, interfaces y base de datos.
3. Implementar la BD relacional con integridad referencial.
4. Implementar las funcionalidades esenciales del MVP en arquitectura por capas.
5. Evaluar el sistema con casos de prueba funcionales.

### MVP (lo que SÍ se implementa)
| ID | Funcionalidad | Actor |
|---|---|---|
| RF-01 | Iniciar sesión / cerrar sesión (administrador) | Administrador |
| RF-02 | CRUD de líneas (número, nombre, tarifa, horario, estado) | Administrador |
| RF-03 | CRUD de paradas (nombre, zona, latitud, longitud) | Administrador |
| RF-04 | Definir recorrido: asignar paradas a una línea con orden y sentido (ida/vuelta) | Administrador |
| RF-05 | Buscar línea por número o nombre | Usuario |
| RF-06 | Ver detalle de línea: recorrido, paradas, tarifa, horario, mapa | Usuario |
| RF-07 | Consultar paradas y qué líneas pasan por cada una | Usuario |
| RF-08 | Planificar viaje: origen y destino (paradas) → líneas que conectan ambas en orden correcto | Usuario |
| RF-09 | Reportar una incidencia de una línea (ej. desvío, retraso) | Usuario |
| RF-10 | Revisar/cambiar estado de incidencias | Administrador |

### Fuera del MVP (se menciona como trabajo futuro)
GPS en tiempo real, pagos, app móvil, transbordos de 2+ líneas, notificaciones.

### Requerimientos no funcionales (RNF)
RNF-01 Contraseñas cifradas · RNF-02 Respuesta de búsqueda < 2 s · RNF-03 Interfaz responsive ·
RNF-04 Validación de entradas (evitar inyección SQL, consultas parametrizadas) · RNF-05 Código modular por capas ·
RNF-06 Mantenibilidad (README + scripts de BD) · RNF-07 Usabilidad (máx. 3 clics para ver una línea).

### Reglas de negocio (RN)
- RN-01 El número de línea es único.
- RN-02 Una línea debe tener al menos 2 paradas para estar "activa".
- RN-03 En un mismo sentido, el orden de paradas de una línea no se repite.
- RN-04 La tarifa debe ser mayor o igual a 0 (valor numérico válido).
- RN-05 Una parada no se elimina si pertenece al recorrido de una línea activa.
- RN-06 Latitud entre -90 y 90; longitud entre -180 y 180.
- RN-07 Solo el administrador crea/edita/elimina; el usuario público solo consulta y reporta.
- RN-08 Una incidencia pasa por estados: Pendiente → En revisión → Resuelta.
- RN-09 En la planificación, la parada de destino debe estar DESPUÉS de la de origen en el mismo sentido.
- RN-10 Una línea inactiva no aparece en búsquedas públicas.

---------------------------------------------------------------------

## 3. BASE DE DATOS (conceptual → lógico → físico)

Entidades y relaciones:
- `usuario` (id, nombre, email UNIQUE, password_hash, rol)
- `linea` (id, numero UNIQUE, nombre, tarifa, hora_inicio, hora_fin, frecuencia_min, estado)
- `parada` (id, nombre, zona, latitud, longitud)
- `recorrido` (id, linea_id FK, parada_id FK, sentido {IDA|VUELTA}, orden) — UNIQUE(linea_id, sentido, orden)
  → resuelve la relación N:M entre `linea` y `parada`
- `incidencia` (id, linea_id FK, descripcion, tipo, estado, fecha, contacto)

Cardinalidades: LINEA 1—N RECORRIDO N—1 PARADA · LINEA 1—N INCIDENCIA.
Entregables de BD: DER (conceptual), modelo relacional (lógico), `database/schema.sql` + `database/seed.sql` (físico).
Incluir: PK, FK con ON DELETE adecuado, CHECK (tarifa >= 0, rangos de coordenadas), UNIQUE, índices en `linea.numero` y `recorrido(linea_id)`.

---------------------------------------------------------------------

## 4. ARQUITECTURA Y ESTRUCTURA DE CARPETAS

```
micrito-scz/
├─ README.md                 (instalación y ejecución)
├─ package.json
├─ database/  schema.sql, seed.sql, micrito.db
├─ src/
│  ├─ server.js              (arranque)
│  ├─ config/                (db, variables)
│  ├─ routes/                (URLs)
│  ├─ controllers/           (reciben/validan petición)
│  ├─ services/              (REGLAS DE NEGOCIO)
│  ├─ repositories/          (SQL)
│  └─ middlewares/           (auth, errores)
├─ public/                   (frontend: index, linea, planificar, admin/*)
├─ docs/                     (UML, wireframes, mockups, capturas, pruebas, informe)
└─ tests/                    (casos de prueba manuales: CP-001...)
```

Frase para la defensa: "El controlador nunca habla con la BD; el servicio aplica las reglas de negocio; el repositorio solo ejecuta SQL."

---------------------------------------------------------------------

## 5. ORDEN DE EJECUCIÓN (paso a paso)

### FASE A – Preparación (1 h)
1. Instalar Git, crear cuenta/repositorio en GitHub (público o privado con el docente invitado).
2. `git init`, primer commit con este PLAN y la estructura.
3. Si hay más integrantes: cada uno con sus propios commits (el historial se evalúa).

### FASE B – Base de datos (2 h)
1. Escribir `schema.sql` y `seed.sql` (5–6 líneas reales, ~25 paradas con coordenadas de SCZ, recorridos).
2. Script que crea la BD. Probar consultas de ejemplo.

### FASE C – Backend (4 h) – en este orden
1. Auth (RF-01) → 2. Líneas (RF-02, RF-05, RF-06) → 3. Paradas (RF-03, RF-07) → 4. Recorridos (RF-04)
→ 5. Planificador (RF-08) → 6. Incidencias (RF-09, RF-10). Reglas RN en la capa `services`.

### FASE D – Frontend (4 h)
Pantallas (mismas que wireframes): Inicio/buscador · Detalle de línea + mapa · Paradas · Planificar viaje ·
Reportar incidencia · Login admin · Panel admin (líneas, paradas, recorridos, incidencias).

### FASE E – Pruebas (1.5 h) – investigación IMRyD
Casos mínimos (haremos 6–8, se piden 3):
| ID | Funcionalidad | Entrada | Esperado |
|---|---|---|---|
| CP-001 | Búsqueda de línea | "35" | Muestra datos y recorrido de la línea 35 |
| CP-002 | RN-01 línea duplicada | Crear línea con número existente | Rechaza con mensaje |
| CP-003 | Planificar viaje | Origen A, destino B (mismo sentido) | Lista líneas válidas |
| CP-004 | RN-09 orden inverso | Origen y destino invertidos | No ofrece esa línea en ese sentido |
| CP-005 | Login | Credenciales erróneas | Acceso denegado |
| CP-006 | RN-05 eliminar parada en uso | Borrar parada de línea activa | Bloquea la operación |
| CP-007 | Reportar incidencia | Línea + descripción | Se guarda en estado Pendiente |
Se ejecutan a mano con capturas reales. Si alguno FALLA, se documenta y se corrige (eso suma en la Discusión).

### FASE F – Informe PDF (5 h) – APA 7
Estructura exacta de la consigna (portada con integrantes, índice, introducción, problemática, objetivos, alcance/MVP,
RF/RNF, RN, casos de uso + narrativas, historias de usuario, clases, actividades, secuencia, wireframes/mockups,
arquitectura, BD, implementación con capturas, **IMRyD de testeo**, conclusiones, referencias, anexos).
Diagramas: se generan en Mermaid/PlantUML/draw.io y se exportan como imagen.

### FASE G – Defensa (1.5 h)
Guion de 10–12 min: problema → objetivos → demo en vivo (buscar línea, planificar viaje, login admin, crear parada,
regla de negocio bloqueando algo) → arquitectura → BD → pruebas → conclusiones.
Prepárate para preguntas: ¿por qué SQLite?, ¿dónde está la regla RN-09?, ¿cómo evitas inyección SQL?, ¿qué es caja negra?,
¿qué pasaría al escalar? Cada integrante debe saber explicar cualquier módulo.

---------------------------------------------------------------------

## 6. CHECKLIST CONTRA LA RÚBRICA

- [ ] MVP funcionando con reglas de negocio (10)
- [ ] BD coherente con modelos, FK/UNIQUE/CHECK (7)
- [ ] Capas separadas y componentes integrados (5)
- [ ] Interfaces iguales a wireframes/mockups (5)
- [ ] PDF APA 7 + commits + IMRyD con ≥3 CP con evidencia (4)
- [ ] Demo + defensa individual (4)
- [ ] README con instalación, scripts de BD, enlace a GitHub (formato de entrega A)

---------------------------------------------------------------------

## 7. SIGUIENTE ACCIÓN

Confirmar 4 datos (ver chat): problemática del equipo, integrantes, uso de Git/GitHub, y si se acepta el stack propuesto.
Luego se construye en este orden: estructura + Git → BD → backend → frontend → pruebas → informe.
