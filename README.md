# MICRITO-SCZ

Sistema de información para consultar tarifas, recorridos, paradas, horarios e incidentes del transporte público (micros) de Santa Cruz de la Sierra, con un panel para mantener los datos y revisar reportes.

**Autor:** Fernando Adriel Montero Casanova · Sistemas de Información I · Docente: Ing. Paul Mauricio Melgar Zabala
**Repositorio:** https://github.com/fernando-420/micrito-scz *(crear y publicar, ver abajo)*

## Requisitos
- Node.js 22.13 o superior (se usa el módulo SQLite incluido en Node, no hay que instalar un servidor de base de datos).
- Git.

## Instalación y ejecución
```powershell
npm install
npm run db:init     # crea database/micrito.db (esquema + datos de prueba + usuarios)
npm start           # http://localhost:3000
npm test            # 20 casos de prueba funcionales con sus resultados
```
- Sitio público: http://localhost:3000
- Panel del personal: http://localhost:3000/panel.html

| Rol | Correo | Contraseña (solo demostración) |
|---|---|---|
| Administrador autorizado | admin@micrito.local | admin123 |
| Revisor de reportes | revisor@micrito.local | revisor123 |

## Arquitectura (3 capas, informe Tabla 24)
```
public/                 Presentación: sitio del pasajero (index.html) y panel (panel.html)
src/routes/             Definición de la API REST
src/controllers/        Reciben la petición y devuelven la respuesta (sin lógica de negocio)
src/services/           Reglas de negocio (RN-01 … RN-14) y validaciones
src/repositories/       Único lugar con SQL
src/middlewares/        Sesión, roles y manejo de errores
database/               schema.sql (modelo físico), seed.sql (datos de prueba)
scripts/init-db.js      Crea la base y los usuarios
tests/run-tests.js      Casos de prueba (caja negra) contra la API
```

## Base de datos
Tablas: `usuario`, `categoria_pasajero`, `tarifa`, `historial_tarifa`, `linea`, `ruta`, `parada`, `ruta_parada`, `horario`, `micro`, `reporte` (Reporte abstracto con ReporteCobro e Incidente en una tabla con discriminador `tipo`). El SQL es estándar y se migra a PostgreSQL/MySQL cambiando `AUTOINCREMENT` y las funciones de fecha.

## Reglas de negocio implementadas
| Código | Regla |
|---|---|
| RN-01 | El número de línea es único |
| RN-02 | Una línea ACTIVA necesita una ruta con al menos 2 paradas |
| RN-03 | El orden de paradas no se repite dentro de una ruta |
| RN-04 | Tarifas y montos deben ser números ≥ 0 |
| RN-05 | No se elimina una parada que pertenece a la ruta de una línea ACTIVA |
| RN-06 | Latitud −90…90, longitud −180…180 |
| RN-07 | Solo el rol autorizado modifica datos (matriz de actores y permisos) |
| RN-08 | Un reporte pasa de PENDIENTE a VERIFICADO o RECHAZADO, con observación obligatoria |
| RN-09 | En la planificación, el destino debe estar después del origen en el mismo sentido |
| RN-10 | Las líneas inactivas no se muestran al público |
| RN-11 | Solo se publican incidentes verificados, sin datos del denunciante (RNF13) |
| RN-12 | Cada cambio de tarifa guarda usuario, fecha, valor anterior y nuevo (RNF11) |
| RN-13 | La fecha del suceso de un reporte no puede ser futura |
| RN-14 | La placa del micro es única y su capacidad mayor a 0 |

## Subir a GitHub
```powershell
git remote add origin https://github.com/fernando-420/micrito-scz.git
git push -u origin main
```
