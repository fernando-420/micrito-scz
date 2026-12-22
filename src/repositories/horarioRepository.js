const { q } = require('../config/db');

module.exports = {
  deLinea: (lineaId) => q('SELECT dia, hora_inicio, hora_fin, frecuencia_min FROM horario WHERE linea_id = ? ORDER BY dia', [lineaId]),
  borrarDeLinea: (lineaId) => q('DELETE FROM horario WHERE linea_id = ?', [lineaId]),
  insertar: (lineaId, h) => q('INSERT INTO horario (linea_id, dia, hora_inicio, hora_fin, frecuencia_min) VALUES (?, ?, ?, ?, ?)',
    [lineaId, h.dia, h.hora_inicio, h.hora_fin, h.frecuencia_min]),
};
