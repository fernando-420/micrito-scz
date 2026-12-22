const { db } = require('../config/db');

module.exports = {
  deLinea: (lineaId) => db.prepare('SELECT dia, hora_inicio, hora_fin, frecuencia_min FROM horario WHERE linea_id = ? ORDER BY dia').all(lineaId),
  borrarDeLinea: (lineaId) => db.prepare('DELETE FROM horario WHERE linea_id = ?').run(lineaId),
  insertar: (lineaId, h) => db.prepare('INSERT INTO horario (linea_id, dia, hora_inicio, hora_fin, frecuencia_min) VALUES (?, ?, ?, ?, ?)')
    .run(lineaId, h.dia, h.hora_inicio, h.hora_fin, h.frecuencia_min),
};
