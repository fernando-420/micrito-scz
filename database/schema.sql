-- Esquema físico de MICRITO-SCZ (SQLite). Refleja el diagrama de clases del informe (Actividad 3).
-- Portable a PostgreSQL: AUTOINCREMENT -> SERIAL, datetime('now') -> NOW().
PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS reporte;
DROP TABLE IF EXISTS micro;
DROP TABLE IF EXISTS horario;
DROP TABLE IF EXISTS ruta_parada;
DROP TABLE IF EXISTS ruta;
DROP TABLE IF EXISTS parada;
DROP TABLE IF EXISTS linea;
DROP TABLE IF EXISTS historial_tarifa;
DROP TABLE IF EXISTS tarifa;
DROP TABLE IF EXISTS categoria_pasajero;
DROP TABLE IF EXISTS usuario;

-- Clase Usuario (abstracta) y especializaciones Administrador / Revisor / Transportista (rol)
CREATE TABLE usuario (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre        TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  rol           TEXT NOT NULL CHECK (rol IN ('ADMIN','REVISOR','TRANSPORTISTA')),
  activo        INTEGER NOT NULL DEFAULT 1 CHECK (activo IN (0,1))
);

CREATE TABLE categoria_pasajero (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre      TEXT NOT NULL UNIQUE,
  descripcion TEXT
);

-- Una tarifa vigente por categoría; cada cambio queda en historial_tarifa (RNF11)
CREATE TABLE tarifa (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  categoria_id   INTEGER NOT NULL UNIQUE REFERENCES categoria_pasajero(id) ON DELETE RESTRICT,
  monto          REAL NOT NULL CHECK (monto >= 0),                               -- RN-04
  vigente_desde  TEXT NOT NULL,                                                  -- 'YYYY-MM-DD'
  norma_respaldo TEXT NOT NULL,
  fuente         TEXT NOT NULL,
  actualizado_en TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE TABLE historial_tarifa (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  tarifa_id      INTEGER NOT NULL REFERENCES tarifa(id) ON DELETE CASCADE,
  monto_anterior REAL,                                                           -- NULL en la primera carga
  monto_nuevo    REAL NOT NULL,
  usuario_id     INTEGER NOT NULL REFERENCES usuario(id),
  fecha          TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE TABLE linea (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  numero         TEXT NOT NULL UNIQUE,                                           -- RN-01
  nombre         TEXT NOT NULL,
  operador       TEXT NOT NULL,
  fuente         TEXT NOT NULL,
  estado         TEXT NOT NULL DEFAULT 'INACTIVA' CHECK (estado IN ('ACTIVA','INACTIVA')),
  actualizado_en TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE TABLE ruta (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  linea_id INTEGER NOT NULL REFERENCES linea(id) ON DELETE CASCADE,
  sentido  TEXT NOT NULL CHECK (sentido IN ('IDA','VUELTA')),
  trazado  TEXT,                                                                 -- JSON [[lat,lng],...] opcional
  UNIQUE (linea_id, sentido)
);

CREATE TABLE parada (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre   TEXT NOT NULL,
  zona     TEXT NOT NULL,
  latitud  REAL NOT NULL CHECK (latitud  BETWEEN -90  AND 90),                   -- RN-06
  longitud REAL NOT NULL CHECK (longitud BETWEEN -180 AND 180),
  tipo     TEXT NOT NULL DEFAULT 'REFERENCIAL' CHECK (tipo IN ('OFICIAL','REFERENCIAL'))
);

-- Relación N:M ordenada entre Ruta y Parada
CREATE TABLE ruta_parada (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  ruta_id   INTEGER NOT NULL REFERENCES ruta(id)   ON DELETE CASCADE,
  parada_id INTEGER NOT NULL REFERENCES parada(id) ON DELETE RESTRICT,           -- RN-05
  orden     INTEGER NOT NULL CHECK (orden >= 1),
  UNIQUE (ruta_id, orden),                                                       -- RN-03
  UNIQUE (ruta_id, parada_id)
);

CREATE TABLE horario (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  linea_id       INTEGER NOT NULL REFERENCES linea(id) ON DELETE CASCADE,
  dia            INTEGER NOT NULL CHECK (dia BETWEEN 1 AND 7),                   -- 1=lunes ... 7=domingo
  hora_inicio    TEXT NOT NULL,
  hora_fin       TEXT NOT NULL,
  frecuencia_min INTEGER NOT NULL CHECK (frecuencia_min > 0),
  UNIQUE (linea_id, dia)
);

CREATE TABLE micro (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  placa            TEXT NOT NULL UNIQUE,                                         -- RN-14
  capacidad_maxima INTEGER NOT NULL CHECK (capacidad_maxima > 0),
  estado           TEXT NOT NULL DEFAULT 'ACTIVO' CHECK (estado IN ('ACTIVO','INACTIVO','MANTENIMIENTO')),
  linea_id         INTEGER REFERENCES linea(id) ON DELETE SET NULL
);

-- Clase Reporte (abstracta) con ReporteCobro e Incidente: tabla única con discriminador "tipo"
CREATE TABLE reporte (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  codigo         TEXT NOT NULL UNIQUE,                                           -- código de seguimiento
  tipo           TEXT NOT NULL CHECK (tipo IN ('COBRO','INCIDENTE')),
  linea_id       INTEGER NOT NULL REFERENCES linea(id) ON DELETE CASCADE,
  fecha_suceso   TEXT NOT NULL,
  descripcion    TEXT NOT NULL,
  contacto       TEXT,                                                           -- opcional, nunca se publica (RNF13)
  estado         TEXT NOT NULL DEFAULT 'PENDIENTE' CHECK (estado IN ('PENDIENTE','VERIFICADO','RECHAZADO')),
  observacion    TEXT,
  revisado_por   INTEGER REFERENCES usuario(id),
  fecha_revision TEXT,
  fecha_registro TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  -- ReporteCobro
  hora_cobro     TEXT,
  monto_cobrado  REAL CHECK (monto_cobrado IS NULL OR monto_cobrado >= 0),
  categoria_id   INTEGER REFERENCES categoria_pasajero(id),
  -- Incidente
  tipo_incidente TEXT CHECK (tipo_incidente IS NULL OR tipo_incidente IN ('ACCIDENTE','ROBO','ACOSO','DESVIO','MALTRATO','OTRO')),
  lugar          TEXT,
  CHECK (
    (tipo = 'COBRO'     AND monto_cobrado IS NOT NULL AND hora_cobro IS NOT NULL) OR
    (tipo = 'INCIDENTE' AND tipo_incidente IS NOT NULL)
  ),
  CHECK (estado = 'PENDIENTE' OR (observacion IS NOT NULL AND revisado_por IS NOT NULL))   -- RN-08
);

CREATE INDEX idx_linea_numero       ON linea(numero);
CREATE INDEX idx_ruta_parada_ruta   ON ruta_parada(ruta_id, orden);
CREATE INDEX idx_ruta_parada_parada ON ruta_parada(parada_id);
CREATE INDEX idx_reporte_estado     ON reporte(estado, tipo);
CREATE INDEX idx_reporte_linea      ON reporte(linea_id);
