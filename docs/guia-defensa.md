# Guía para la defensa (10 minutos)

## Antes de empezar
1. Iniciar MySQL (`scripts/mysql-start.ps1`) y el sistema con `npm start`.
2. Abrir `http://localhost:3000` (público) y `http://localhost:3000/panel.html` (panel) en dos pestañas.
3. Tener a mano el PDF del informe y el repositorio en GitHub.

## Guion
1. **Problema (1 min).** Tarifas poco claras, no saber qué micro tomar ni dónde, y reclamos sin seguimiento.
2. **Pasajero (3 min).**
   - Inicio → buscar la línea 35 → recorrido, paradas y horario.
   - Tarifas por categoría con su norma de respaldo.
   - Planificar: Plan 3000 → Plaza 24 de Septiembre (directa) y Plan 3000 → Equipetrol (transbordo).
   - Reportar un cobro con interno → copiar el código → «Seguimiento».
3. **Revisor (1 min).** Entrar con el revisor → verificar un incidente con observación → ver que aparece en la línea sin datos del denunciante.
4. **Administrador (2 min).** Crear una línea → editor de ruta: tocar el mapa para crear paradas → activar (RN-02) → cambiar una tarifa y ver el historial → filtrar micros por línea.
5. **Técnica (2 min).** Mostrar `npm test` (25/25), el esquema de tres capas y una restricción de la base de datos (por ejemplo, `ck_micro_cap`).
6. **Cierre (1 min).** Limitaciones y trabajo futuro.

## Preguntas probables
- **¿Por qué tres capas?** Para separar pantalla, reglas de negocio y datos; cambiar de SQLite a MySQL no tocó las pantallas.
- **¿Cómo se protegen las reglas de negocio?** En el servicio (mensaje claro) y en la base de datos (CHECK, UNIQUE, FK).
- **¿Qué pruebas hiciste?** 25 casos de caja negra sobre la API, en una base de datos aparte, con resultados reales en el anexo B.
- **¿Qué quedó fuera?** GPS en vivo, ocupación, zonas de riesgo y el rol de transportista.
- **¿El recorrido del mapa es el oficial?** No: es el camino más corto por calles (OSRM) entre las paradas cargadas.
- **¿Qué falta para producción?** HTTPS, copias de seguridad, cambiar contraseñas de demostración, validar datos con operadores y la autoridad.

## Limitaciones que debes decir tú primero
- Datos de ejemplo, no oficiales.
- Planificador con un transbordo y sin horarios.
- No se probó con usuarios reales ni el acceso con Google.
- Sesión en memoria (un solo servidor).
