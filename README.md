# MICRITO-SCZ

Sistema de información para consultar tarifas, recorridos, paradas, horarios e incidentes del transporte público (micros) de Santa Cruz de la Sierra, con un panel para mantener los datos y revisar reportes.

**Autor:** Fernando Adriel Montero Casanova · Sistemas de Información I · Docente: Ing. Paul Mauricio Melgar Zabala
**Repositorio:** https://github.com/fernando-420/micrito-scz

## Requisitos
- Node.js 22 o superior.
- MySQL Server 8.4 (`winget install --id Oracle.MySQL -e`).
- Git.

## Instalación y ejecución
```powershell
npm install
powershell -File scripts\mysql-start.ps1                       # inicia MySQL (si no está corriendo)
& "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe" -u root < database\mysql-setup.sql   # una sola vez: crea BD y usuario
npm run db:init     # crea las tablas, los usuarios y los datos de prueba en MySQL
npm start           # http://localhost:3000
npm test            # 25 casos de prueba funcionales (usa la base micrito_scz_test)
```

### Base de datos (MySQL)
| Dato | Valor |
|---|---|
| Base | `micrito_scz` (pruebas: `micrito_scz_test`) |
| Usuario / clave de la aplicación | `micrito` / `micrito123` |
| Usuario root (solo desarrollo local) | `root` / `root123` |
| Datos de MySQL | `C:\Users\Usuario\mysql-micrito\data` |

Consola de MySQL:
```powershell
& "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe" -u micrito -pmicrito123 micrito_scz
```
Dentro: `SHOW TABLES;`, `SELECT * FROM linea;`, `DESCRIBE reporte;`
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
src/services/           Reglas de negocio (RN-01 … RN-15) y validaciones
src/repositories/       Único lugar con SQL
src/middlewares/        Sesión, roles y manejo de errores
database/               schema.sql (modelo físico), seed.sql (datos de prueba)
scripts/init-db.js      Crea la base y los usuarios
tests/run-tests.js      Casos de prueba (caja negra) contra la API
```

## Base de datos
Tablas: `usuario`, `categoria_pasajero`, `tarifa`, `historial_tarifa`, `linea`, `ruta`, `parada`, `ruta_parada`, `horario`, `micro`, `reporte` (Reporte abstracto con ReporteCobro e Incidente en una tabla con discriminador `tipo`). Motor: MySQL 8.4 (InnoDB) con claves foráneas, restricciones UNIQUE y CHECK que respaldan las reglas de negocio.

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
| RN-15 | El interno (hasta 10 letras, números o guiones) es único dentro de su línea; en un reporte es opcional y, si coincide con un micro registrado de esa línea, el revisor ve su placa |

## Documentación`r`n`r`nEl informe técnico final (PDF y DOCX, APA 7) está en `docs/informe/`, con los mockups en `docs/mockups/` y las capturas de evidencia en `docs/capturas/`.`r`n`r`n## Inicio de sesión con Google (opcional)

El panel permite entrar con correo y contraseña. El botón **Continuar con Google** solo funciona si el servidor tiene un Client ID de Google:

1. En [Google Cloud Console](https://console.cloud.google.com/apis/credentials) crear un *ID de cliente de OAuth* de tipo **Aplicación web** y agregar como origen autorizado la URL del sitio (por ejemplo `http://localhost:3000`).
2. Iniciar el servidor con la variable de entorno: `$env:GOOGLE_CLIENT_ID = "<tu-client-id>"; npm start`.
3. Solo entran las cuentas de Google cuyo correo **ya esté registrado** como administrador o revisor en la tabla `usuario`; cualquier otra recibe 403.

Sin `GOOGLE_CLIENT_ID` el botón se muestra pero avisa que no está activado y el endpoint `POST /api/auth/google` responde 501.

