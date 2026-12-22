-- Datos de prueba. Los usuarios (id 1 = admin, id 2 = revisor) los crea scripts/init-db.js antes de este archivo.
-- Las líneas, horarios y coordenadas son de DEMOSTRACIÓN y deben validarse con operadores y autoridad (informe, Recomendaciones).

INSERT INTO categoria_pasajero (id, nombre, descripcion) VALUES
 (1, 'Regular',                 'Pasajero adulto'),
 (2, 'Universitario',           'Con credencial vigente'),
 (3, 'Estudiante de secundaria','Con credencial'),
 (4, 'Adulto mayor',            'Persona adulta mayor'),
 (5, 'Persona con discapacidad','Con carnet'),
 (6, 'Escolar de primaria',     'Escolar de primaria'),
 (7, 'Menor',                   'Menor de edad'),
 (8, 'Benemérito o policía uniformado', 'Exento de pago'),
 (9, 'Tarifa nocturna',         'Sin tarifa registrada: el Concejo informó que no existe tarifa nocturna diferenciada');

-- Tarifas según la Ley Autonómica Municipal N.º 1913 (informe, Contexto Normativo Local). La categoría 9 queda sin tarifa a propósito.
INSERT INTO tarifa (categoria_id, monto, vigente_desde, norma_respaldo, fuente) VALUES
 (1, 3.50, '2026-10-05', 'Ley Autonómica Municipal N.º 1913', 'Concejo Municipal de Santa Cruz de la Sierra'),
 (2, 1.00, '2026-10-05', 'Ley Autonómica Municipal N.º 1913', 'Concejo Municipal de Santa Cruz de la Sierra'),
 (3, 1.00, '2026-10-05', 'Ley Autonómica Municipal N.º 1913', 'Concejo Municipal de Santa Cruz de la Sierra'),
 (4, 1.00, '2026-10-05', 'Ley Autonómica Municipal N.º 1913', 'Concejo Municipal de Santa Cruz de la Sierra'),
 (5, 1.00, '2026-10-05', 'Ley Autonómica Municipal N.º 1913', 'Concejo Municipal de Santa Cruz de la Sierra'),
 (6, 0.50, '2026-10-05', 'Ley Autonómica Municipal N.º 1913', 'Concejo Municipal de Santa Cruz de la Sierra'),
 (7, 0.50, '2026-10-05', 'Ley Autonómica Municipal N.º 1913', 'Concejo Municipal de Santa Cruz de la Sierra'),
 (8, 0.00, '2026-10-05', 'Ley Autonómica Municipal N.º 1913', 'Concejo Municipal de Santa Cruz de la Sierra');

INSERT INTO historial_tarifa (tarifa_id, monto_anterior, monto_nuevo, usuario_id)
SELECT id, NULL, monto, 1 FROM tarifa;

INSERT INTO linea (id, numero, nombre, operador, fuente, estado) VALUES
 (1, '12', 'Bimodal - Equipetrol',               'Sindicato de prueba A', 'Datos de prueba (por validar)', 'ACTIVA'),
 (2, '35', 'Plan 3000 - Plaza 24 de Septiembre', 'Sindicato de prueba B', 'Datos de prueba (por validar)', 'ACTIVA'),
 (3, '18', 'Abasto - Equipetrol',                'Sindicato de prueba C', 'Datos de prueba (por validar)', 'ACTIVA'),
 (4, '56', 'Plaza - La Guardia',                 'Sindicato de prueba D', 'Datos de prueba (por validar)', 'ACTIVA'),
 (5, '7',  'Bimodal - Mutualista',               'Sindicato de prueba A', 'Datos de prueba (por validar)', 'ACTIVA'),
 (6, '99', 'Línea en revisión (sin recorrido)',  'Por definir',           'Pendiente de validación',       'INACTIVA');

INSERT INTO parada (id, nombre, zona, latitud, longitud, tipo) VALUES
 (1,  'Plaza 24 de Septiembre', 'Centro',     -17.78340, -63.18210, 'OFICIAL'),
 (2,  'Terminal Bimodal',       'Este',       -17.79160, -63.16510, 'OFICIAL'),
 (3,  'Hospital Japonés',       '2do Anillo', -17.77050, -63.16650, 'REFERENCIAL'),
 (4,  'Parque Urbano',          '2do Anillo', -17.77150, -63.17900, 'REFERENCIAL'),
 (5,  'Equipetrol',             'Equipetrol', -17.76000, -63.19500, 'REFERENCIAL'),
 (6,  'Mercado Abasto',         'Abasto',     -17.80030, -63.15780, 'REFERENCIAL'),
 (7,  'Mercado Los Pozos',      'Centro',     -17.78890, -63.17450, 'REFERENCIAL'),
 (8,  'Plan 3000',              'Plan 3000',  -17.82000, -63.13000, 'REFERENCIAL'),
 (9,  'Cristo Redentor',        '1er Anillo', -17.76860, -63.18320, 'REFERENCIAL'),
 (10, 'Mutualista',             '3er Anillo', -17.77620, -63.19820, 'REFERENCIAL'),
 (11, 'La Guardia',             'La Guardia', -17.90000, -63.32000, 'REFERENCIAL'),
 (12, 'Parada sin uso (prueba)','Norte',      -17.75000, -63.17000, 'REFERENCIAL');

-- Rutas: línea n tiene ruta IDA (2n-1) y VUELTA (2n); la línea 6 aún no tiene ruta
INSERT INTO ruta (id, linea_id, sentido) VALUES
 (1,1,'IDA'),(2,1,'VUELTA'),(3,2,'IDA'),(4,2,'VUELTA'),(5,3,'IDA'),(6,3,'VUELTA'),
 (7,4,'IDA'),(8,4,'VUELTA'),(9,5,'IDA'),(10,5,'VUELTA');

INSERT INTO ruta_parada (ruta_id, parada_id, orden) VALUES
 (1, 2, 1), (1, 3, 2), (1, 4, 3), (1, 5, 4),
 (3, 8, 1), (3, 6, 2), (3, 7, 3), (3, 1, 4),
 (5, 6, 1), (5, 7, 2), (5, 1, 3), (5, 9, 4), (5, 5, 5),
 (7, 1, 1), (7, 10,2), (7, 11,3),
 (9, 2, 1), (9, 1, 2), (9, 10,3);

-- VUELTA = IDA invertida
INSERT INTO ruta_parada (ruta_id, parada_id, orden)
SELECT v.id, rp.parada_id,
       (SELECT MAX(m.orden) FROM ruta_parada m WHERE m.ruta_id = i.id) + 1 - rp.orden
FROM ruta i
JOIN ruta v ON v.linea_id = i.linea_id AND v.sentido = 'VUELTA'
JOIN ruta_parada rp ON rp.ruta_id = i.id
WHERE i.sentido = 'IDA';

-- Horario de lunes a domingo para las líneas activas
INSERT INTO horario (linea_id, dia, hora_inicio, hora_fin, frecuencia_min)
SELECT h.linea_id, dias.dia, h.inicio, h.fin, h.frec
FROM (SELECT 1 AS linea_id, '05:30' AS inicio, '22:30' AS fin, 10 AS frec
      UNION ALL SELECT 2, '05:00', '23:00', 8
      UNION ALL SELECT 3, '05:30', '22:00', 12
      UNION ALL SELECT 4, '06:00', '21:00', 15
      UNION ALL SELECT 5, '06:00', '21:30', 12) h
CROSS JOIN (SELECT 1 AS dia UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
            UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7) dias;

INSERT INTO micro (placa, interno, capacidad_maxima, estado, linea_id) VALUES
 ('1234-ABC', '12', 40, 'ACTIVO', 2), ('2345-BCD', '27', 40, 'ACTIVO', 2), ('3456-CDE', '05', 35, 'ACTIVO', 1), ('4567-DEF', '31', 35, 'MANTENIMIENTO', 3);

INSERT INTO reporte (codigo, tipo, linea_id, fecha_suceso, descripcion, contacto, estado, observacion, revisado_por, fecha_revision, tipo_incidente, lugar) VALUES
 ('MSCZ-DEMO01', 'INCIDENTE', 2, '2026-12-10', 'El micro de la línea 35 se desvió por la avenida paralela sin avisar a los pasajeros.', NULL, 'VERIFICADO', 'Confirmado con otros dos reportes del mismo día.', 2, '2026-12-11 09:00:00', 'DESVIO', 'Av. Cristo Redentor');

INSERT INTO reporte (codigo, tipo, linea_id, fecha_suceso, descripcion, contacto, interno, hora_cobro, monto_cobrado, categoria_id) VALUES
 ('MSCZ-DEMO02', 'COBRO', 1, '2026-12-15', 'El conductor cobró más que la tarifa regular de la ley.', 'demo@ejemplo.com', '05', '23:10', 5.00, 1);
