-- Esquema físico (SQLite). Portable a PostgreSQL cambiando tipos AUTOINCREMENT -> SERIAL.
PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS incidencia;
DROP TABLE IF EXISTS recorrido;
DROP TABLE IF EXISTS parada;
DROP TABLE IF EXISTS linea;
DROP TABLE IF EXISTS usuario;

CREATE TABLE usuario (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre        TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  rol           TEXT NOT NULL DEFAULT 'ADMIN' CHECK (rol IN ('ADMIN'))
);

CREATE TABLE linea (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  numero         TEXT NOT NULL UNIQUE,                       -- RN-01
  nombre         TEXT NOT NULL,
  tarifa         REAL NOT NULL CHECK (tarifa >= 0),          -- RN-04
  hora_inicio    TEXT NOT NULL,                              -- 'HH:MM'
  hora_fin       TEXT NOT NULL,
  frecuencia_min INTEGER NOT NULL CHECK (frecuencia_min > 0),
  estado         TEXT NOT NULL DEFAULT 'INACTIVA' CHECK (estado IN ('ACTIVA','INACTIVA'))
);

CREATE TABLE parada (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre   TEXT NOT NULL,
  zona     TEXT NOT NULL,
  latitud  REAL NOT NULL CHECK (latitud  BETWEEN -90  AND 90),   -- RN-06
  longitud REAL NOT NULL CHECK (longitud BETWEEN -180 AND 180)
);

-- Resuelve la relación N:M entre linea y parada
CREATE TABLE recorrido (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  linea_id  INTEGER NOT NULL REFERENCES linea(id)  ON DELETE CASCADE,
  parada_id INTEGER NOT NULL REFERENCES parada(id) ON DELETE RESTRICT,   -- RN-05
  sentido   TEXT NOT NULL CHECK (sentido IN ('IDA','VUELTA')),
  orden     INTEGER NOT NULL CHECK (orden >= 1),
  UNIQUE (linea_id, sentido, orden),                                     -- RN-03
  UNIQUE (linea_id, sentido, parada_id)
);

CREATE TABLE incidencia (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  linea_id    INTEGER NOT NULL REFERENCES linea(id) ON DELETE CASCADE,
  tipo        TEXT NOT NULL CHECK (tipo IN ('DESVIO','RETRASO','TARIFA','OTRO')),
  descripcion TEXT NOT NULL,
  contacto    TEXT,
  estado      TEXT NOT NULL DEFAULT 'PENDIENTE' CHECK (estado IN ('PENDIENTE','EN_REVISION','RESUELTA')),  -- RN-08
  fecha       TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE INDEX idx_linea_numero      ON linea(numero);
CREATE INDEX idx_recorrido_linea   ON recorrido(linea_id, sentido, orden);
CREATE INDEX idx_recorrido_parada  ON recorrido(parada_id);
CREATE INDEX idx_incidencia_estado ON incidencia(estado);
