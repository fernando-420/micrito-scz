-- Esquema físico de MICRITO-SCZ (MySQL 8). Refleja el diagrama de clases del informe (Actividad 3).
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS reporte, micro, horario, ruta_parada, ruta, parada, linea, historial_tarifa, tarifa, categoria_pasajero, usuario;
SET FOREIGN_KEY_CHECKS = 1;

-- Clase Usuario (abstracta) y especializaciones Administrador / Revisor / Transportista (rol)
CREATE TABLE usuario (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nombre        VARCHAR(100) NOT NULL,
  email         VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  rol           VARCHAR(15)  NOT NULL,
  activo        TINYINT(1)   NOT NULL DEFAULT 1,
  CONSTRAINT ck_usuario_rol CHECK (rol IN ('ADMIN','REVISOR','TRANSPORTISTA'))
) ENGINE=InnoDB;

CREATE TABLE categoria_pasajero (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nombre      VARCHAR(80) NOT NULL UNIQUE,
  descripcion VARCHAR(255)
) ENGINE=InnoDB;

-- Una tarifa vigente por categoría; cada cambio queda en historial_tarifa (RNF11)
CREATE TABLE tarifa (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  categoria_id   INT NOT NULL UNIQUE,
  monto          DECIMAL(8,2) NOT NULL,
  vigente_desde  DATE NOT NULL,
  norma_respaldo VARCHAR(150) NOT NULL,
  fuente         VARCHAR(150) NOT NULL,
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_tarifa_categoria FOREIGN KEY (categoria_id) REFERENCES categoria_pasajero(id) ON DELETE RESTRICT,
  CONSTRAINT ck_tarifa_monto CHECK (monto >= 0)                                          -- RN-04
) ENGINE=InnoDB;

CREATE TABLE historial_tarifa (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  tarifa_id      INT NOT NULL,
  monto_anterior DECIMAL(8,2),                                                           -- NULL en la primera carga
  monto_nuevo    DECIMAL(8,2) NOT NULL,
  usuario_id     INT NOT NULL,
  fecha          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_hist_tarifa  FOREIGN KEY (tarifa_id)  REFERENCES tarifa(id)  ON DELETE CASCADE,
  CONSTRAINT fk_hist_usuario FOREIGN KEY (usuario_id) REFERENCES usuario(id)
) ENGINE=InnoDB;

CREATE TABLE linea (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  numero         VARCHAR(10)  NOT NULL UNIQUE,                                           -- RN-01
  nombre         VARCHAR(120) NOT NULL,
  operador       VARCHAR(120) NOT NULL,
  fuente         VARCHAR(150) NOT NULL,
  estado         VARCHAR(10)  NOT NULL DEFAULT 'INACTIVA',
  actualizado_en DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT ck_linea_estado CHECK (estado IN ('ACTIVA','INACTIVA'))
) ENGINE=InnoDB;

CREATE TABLE ruta (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  linea_id INT NOT NULL,
  sentido  VARCHAR(6) NOT NULL,
  trazado  TEXT,                                                                         -- JSON [[lat,lng],...] opcional
  CONSTRAINT fk_ruta_linea FOREIGN KEY (linea_id) REFERENCES linea(id) ON DELETE CASCADE,
  CONSTRAINT uq_ruta UNIQUE (linea_id, sentido),
  CONSTRAINT ck_ruta_sentido CHECK (sentido IN ('IDA','VUELTA'))
) ENGINE=InnoDB;

CREATE TABLE parada (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  nombre   VARCHAR(120) NOT NULL,
  zona     VARCHAR(80)  NOT NULL,
  latitud  DOUBLE NOT NULL,
  longitud DOUBLE NOT NULL,
  tipo     VARCHAR(11) NOT NULL DEFAULT 'REFERENCIAL',
  CONSTRAINT ck_parada_lat  CHECK (latitud  BETWEEN -90  AND 90),                        -- RN-06
  CONSTRAINT ck_parada_lng  CHECK (longitud BETWEEN -180 AND 180),
  CONSTRAINT ck_parada_tipo CHECK (tipo IN ('OFICIAL','REFERENCIAL'))
) ENGINE=InnoDB;

-- Relación N:M ordenada entre Ruta y Parada
CREATE TABLE ruta_parada (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  ruta_id   INT NOT NULL,
  parada_id INT NOT NULL,
  orden     INT NOT NULL,
  CONSTRAINT fk_rp_ruta   FOREIGN KEY (ruta_id)   REFERENCES ruta(id)   ON DELETE CASCADE,
  CONSTRAINT fk_rp_parada FOREIGN KEY (parada_id) REFERENCES parada(id) ON DELETE RESTRICT,   -- RN-05
  CONSTRAINT uq_rp_orden  UNIQUE (ruta_id, orden),                                       -- RN-03
  CONSTRAINT uq_rp_parada UNIQUE (ruta_id, parada_id),
  CONSTRAINT ck_rp_orden  CHECK (orden >= 1)
) ENGINE=InnoDB;

CREATE TABLE horario (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  linea_id       INT NOT NULL,
  dia            TINYINT NOT NULL,                                                       -- 1=lunes ... 7=domingo
  hora_inicio    VARCHAR(5) NOT NULL,
  hora_fin       VARCHAR(5) NOT NULL,
  frecuencia_min INT NOT NULL,
  CONSTRAINT fk_horario_linea FOREIGN KEY (linea_id) REFERENCES linea(id) ON DELETE CASCADE,
  CONSTRAINT uq_horario UNIQUE (linea_id, dia),
  CONSTRAINT ck_horario_dia  CHECK (dia BETWEEN 1 AND 7),
  CONSTRAINT ck_horario_frec CHECK (frecuencia_min > 0)
) ENGINE=InnoDB;

CREATE TABLE micro (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  placa            VARCHAR(15) NOT NULL UNIQUE,                                          -- RN-14
  interno          VARCHAR(10) NULL,                                                     -- número de interno dentro de su línea (RN-15)
  capacidad_maxima INT NOT NULL,
  estado           VARCHAR(13) NOT NULL DEFAULT 'ACTIVO',
  linea_id         INT NULL,
  CONSTRAINT fk_micro_linea FOREIGN KEY (linea_id) REFERENCES linea(id) ON DELETE SET NULL,
  CONSTRAINT uq_micro_interno UNIQUE (linea_id, interno),                              -- RN-15: un interno por línea\n  CONSTRAINT ck_micro_cap    CHECK (capacidad_maxima > 0),
  CONSTRAINT ck_micro_estado CHECK (estado IN ('ACTIVO','INACTIVO','MANTENIMIENTO'))
) ENGINE=InnoDB;

-- Clase Reporte (abstracta) con ReporteCobro e Incidente: tabla única con discriminador "tipo"
CREATE TABLE reporte (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  codigo         VARCHAR(20) NOT NULL UNIQUE,                                            -- código de seguimiento
  tipo           VARCHAR(10) NOT NULL,
  linea_id       INT NOT NULL,
  fecha_suceso   DATE NOT NULL,
  descripcion    VARCHAR(500) NOT NULL,
  contacto       VARCHAR(100),                                                           -- opcional, nunca se publica (RNF13)
  estado         VARCHAR(10) NOT NULL DEFAULT 'PENDIENTE',
  observacion    VARCHAR(500),
  revisado_por   INT NULL,
  fecha_revision DATETIME NULL,
  fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  -- ReporteCobro
  interno        VARCHAR(10),                                                            -- interno del micro que vio el pasajero (opcional)
  hora_cobro     VARCHAR(5),
  monto_cobrado  DECIMAL(8,2),
  categoria_id   INT NULL,
  -- Incidente
  tipo_incidente VARCHAR(10),
  lugar          VARCHAR(150),
  CONSTRAINT fk_rep_linea     FOREIGN KEY (linea_id)     REFERENCES linea(id) ON DELETE CASCADE,
  CONSTRAINT fk_rep_revisor   FOREIGN KEY (revisado_por) REFERENCES usuario(id),
  CONSTRAINT fk_rep_categoria FOREIGN KEY (categoria_id) REFERENCES categoria_pasajero(id),
  CONSTRAINT ck_rep_tipo   CHECK (tipo IN ('COBRO','INCIDENTE')),
  CONSTRAINT ck_rep_estado CHECK (estado IN ('PENDIENTE','VERIFICADO','RECHAZADO')),
  CONSTRAINT ck_rep_monto  CHECK (monto_cobrado IS NULL OR monto_cobrado >= 0),
  CONSTRAINT ck_rep_tinc   CHECK (tipo_incidente IS NULL OR tipo_incidente IN ('ACCIDENTE','ROBO','ACOSO','DESVIO','MALTRATO','OTRO')),
  CONSTRAINT ck_rep_campos CHECK (
    (tipo = 'COBRO'     AND monto_cobrado IS NOT NULL AND hora_cobro IS NOT NULL) OR
    (tipo = 'INCIDENTE' AND tipo_incidente IS NOT NULL)),
  CONSTRAINT ck_rep_revision CHECK (estado = 'PENDIENTE' OR (observacion IS NOT NULL AND revisado_por IS NOT NULL))  -- RN-08
) ENGINE=InnoDB;

CREATE INDEX idx_ruta_parada_parada ON ruta_parada(parada_id);
CREATE INDEX idx_reporte_estado     ON reporte(estado, tipo);
CREATE INDEX idx_reporte_linea      ON reporte(linea_id);
