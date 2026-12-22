# Verificación contra la rúbrica del entregable final (35 pts)

Fecha de la verificación: 22 de diciembre de 2026.

| Criterio | Pts | Evidencia en el proyecto | Estado |
|---|---|---|---|
| Funcionalidades del MVP | 10 | Consulta de líneas, tarifas y paradas; planificador (directa, transbordo, «Desde mi ubicación»); reportes de cobro e incidente con código; revisión; panel de líneas, rutas con mapa, paradas, tarifas con historial y micros con filtros. Probado con `npm test` (25/25) y con capturas en `docs/capturas/`. | Cumple |
| Base de datos | 7 | MySQL 8.4, 11 tablas, 15 reglas de negocio con CHECK, UNIQUE y FK (`database/schema.sql`), datos de ejemplo (`seed.sql`), diagrama ER y modelos conceptual, lógico y físico en el informe. | Cumple |
| Arquitectura | 5 | Tres capas (rutas → controladores → servicios → repositorios → MySQL); solo los repositorios escriben SQL. Diagrama y tabla de 33 operaciones de la API en el informe. | Cumple |
| Interfaces coherentes con wireframes y mockups | 5 | Wireframes en `docs/wireframes/`, mockups en `docs/mockups/` y tabla de coherencia diseño ↔ implementación en el informe. | Cumple |
| Documentación (PDF, APA 7, IMRyD con ≥ 3 casos con evidencia) y Git | 4 | `docs/informe/Informe_Final_MICRITO_SCZ.pdf`; 25 casos con entrada, esperado, obtenido, estado y evidencia; salida completa de `npm test` en el anexo B; historial de commits en el anexo C. | Cumple |
| Defensa | 4 | Guía en `docs/guia-defensa.md` (demostración de 10 minutos, preguntas probables y limitaciones). | Preparada |

## Puntos que conviene conocer antes de entregar

- El PDF se entrega en la plataforma (Moodle) y el repositorio en GitHub: https://github.com/fernando-420/micrito-scz
- Los commits nuevos de esta sesión están en la rama `main` local. Si no se suben (`git push`), GitHub no los mostrará.
- Las contraseñas de demostración están en el repositorio público. Son solo para uso local.
- No se probó con usuarios reales ni el inicio de sesión con Google; el informe lo declara como limitación.
