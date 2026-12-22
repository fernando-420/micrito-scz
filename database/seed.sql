-- Datos de ejemplo (coordenadas aproximadas; líneas de demostración, no oficiales)
INSERT INTO linea (id, numero, nombre, tarifa, hora_inicio, hora_fin, frecuencia_min, estado) VALUES
 (1, '12', 'Bimodal - Equipetrol',          2.00, '05:30', '22:30', 10, 'ACTIVA'),
 (2, '35', 'Plan 3000 - Plaza 24 de Sept.', 2.00, '05:00', '23:00',  8, 'ACTIVA'),
 (3, '18', 'Abasto - Equipetrol',           2.00, '05:30', '22:00', 12, 'ACTIVA'),
 (4, '56', 'Plaza - La Guardia',            3.00, '06:00', '21:00', 15, 'ACTIVA'),
 (5, '7',  'Bimodal - Mutualista',          2.00, '06:00', '21:30', 12, 'ACTIVA'),
 (6, '99', 'Linea en revision (sin recorrido)', 2.00, '06:00', '20:00', 20, 'INACTIVA');

INSERT INTO parada (id, nombre, zona, latitud, longitud) VALUES
 (1,  'Plaza 24 de Septiembre', 'Centro',     -17.78340, -63.18210),
 (2,  'Terminal Bimodal',       'Este',       -17.79160, -63.16510),
 (3,  'Hospital Japonés',       '2do Anillo', -17.77050, -63.16650),
 (4,  'Parque Urbano',          '2do Anillo', -17.77150, -63.17900),
 (5,  'Equipetrol',             'Equipetrol', -17.76000, -63.19500),
 (6,  'Mercado Abasto',         'Abasto',     -17.80030, -63.15780),
 (7,  'Mercado Los Pozos',      'Centro',     -17.78890, -63.17450),
 (8,  'Plan 3000',              'Plan 3000',  -17.82000, -63.13000),
 (9,  'Cristo Redentor',        '1er Anillo', -17.76860, -63.18320),
 (10, 'Mutualista',             '3er Anillo', -17.77620, -63.19820),
 (11, 'La Guardia',             'La Guardia', -17.90000, -63.32000),
 (12, 'Plaza Mayorista (sin uso)', 'Norte',   -17.75000, -63.17000);

-- Recorrido IDA (la VUELTA se genera invertida más abajo)
INSERT INTO recorrido (linea_id, parada_id, sentido, orden) VALUES
 (1, 2, 'IDA', 1), (1, 3, 'IDA', 2), (1, 4, 'IDA', 3), (1, 5, 'IDA', 4),
 (2, 8, 'IDA', 1), (2, 6, 'IDA', 2), (2, 7, 'IDA', 3), (2, 1, 'IDA', 4),
 (3, 6, 'IDA', 1), (3, 7, 'IDA', 2), (3, 1, 'IDA', 3), (3, 9, 'IDA', 4), (3, 5, 'IDA', 5),
 (4, 1, 'IDA', 1), (4, 10,'IDA', 2), (4, 11,'IDA', 3),
 (5, 2, 'IDA', 1), (5, 1, 'IDA', 2), (5, 10,'IDA', 3);

INSERT INTO recorrido (linea_id, parada_id, sentido, orden)
SELECT r.linea_id, r.parada_id, 'VUELTA',
       (SELECT MAX(orden) FROM recorrido m WHERE m.linea_id = r.linea_id AND m.sentido = 'IDA') + 1 - r.orden
FROM recorrido r WHERE r.sentido = 'IDA';

INSERT INTO incidencia (linea_id, tipo, descripcion, contacto, estado) VALUES
 (2, 'RETRASO', 'La línea 35 demora más de 25 minutos en la mañana.', NULL, 'PENDIENTE');
