# Estado del proyecto y pendientes

Fuente de diseño: `Informe_MICRITO_SCZ_Actividad_3.docx` (45 requisitos, 14 casos de uso, 4 historias, diagramas de clases, actividades y secuencia). El sistema se construyó para coincidir con ese informe.

## Casos de uso del informe → implementación
| CU | Descripción | Estado | Dónde |
|---|---|---|---|
| CU01 | Buscar opciones de ruta (Should Have) | Hecho (extra) | `#/planificar`, `GET /planificar` |
| CU02 | Consultar línea | Hecho | `#/linea/:id`, `GET /lineas/:id` |
| CU03 | Consultar tarifa | Hecho | `#/tarifas`, `GET /tarifas` |
| CU04 | Registrar reclamo de cobro | Hecho | `#/reportar`, `POST /reportes` |
| CU05 | Registrar incidente | Hecho | `#/reportar`, `POST /reportes` |
| CU06 | Consultar incidentes revisados | Hecho | `GET /lineas/:id/incidentes` |
| CU07 | Consultar estado de reporte | Hecho | `#/seguimiento`, `GET /reportes/:codigo` |
| CU08 | Registrar línea, ruta, paradas, horario | Hecho | Panel › Líneas / Paradas |
| CU09 | Cargar tarifa con historial | Hecho | Panel › Tarifas |
| CU10 | Registrar micro y capacidad | Hecho | Panel › Micros |
| CU11 | Listado de incidentes revisados | Hecho | Panel › Incidentes revisados |
| CU12 | Proponer cambios (transportista) | Fuera del MVP (igual que el informe) | — |
| CU13 | Revisar reportes | Hecho | Panel (rol Revisor) › Reportes |
| CU14 | Iniciar sesión | Hecho | Panel |

## Requisitos no funcionales que quedan fuera de esta versión (declarar en la defensa)
- RNF05/RNF06 (consulta sin conexión): Should Have, no implementado.
- RNF12 (HTTPS) y RNF18/19 (copia diaria y restauración): se resuelven al desplegar; la BD es un solo archivo copiable.
- RNF01/02/14/15 (metas de tiempo y usabilidad con 10 usuarios): requieren medición en piloto.
- GPS, ocupación, zonas de riesgo (RF11–RF18): Won't/Should Have, postergados igual que en el informe.

## Pendientes para la entrega (orden recomendado)
1. Crear el repositorio en GitHub y hacer `git push` (ver README).
2. Capturas de pantalla reales de cada pantalla para el informe y para las evidencias de pruebas.
3. Diseño conceptual, lógico y físico de la BD en el informe (DER, modelo relacional, `schema.sql`).
4. Wireframes y mockups (pueden hacerse a partir de las pantallas, pero el informe pide el diseño previo).
5. Capítulo de investigación IMRyD sobre estrategias de testeo, usando la salida de `npm test` (20 casos) y capturas.
6. Capítulos nuevos del informe: implementación y evidencias, conclusiones y referencias APA 7 ampliadas.
7. Ensayo de la defensa (cada decisión técnica tiene su respuesta en el README).
