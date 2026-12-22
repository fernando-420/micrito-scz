const { q } = require('../config/db');

module.exports = {
  listar: () => q('SELECT m.*, l.numero AS linea_numero FROM micro m LEFT JOIN linea l ON l.id = m.linea_id ORDER BY m.id'),
  porId: async (id) => (await q('SELECT * FROM micro WHERE id = ?', [id]))[0],
  porPlaca: async (placa) => (await q('SELECT * FROM micro WHERE placa = ?', [placa]))[0],
  crear: async (m) => (await q('INSERT INTO micro (placa, interno, capacidad_maxima, estado, linea_id) VALUES (?, ?, ?, ?, ?)',
    [m.placa, m.interno, m.capacidad_maxima, m.estado, m.linea_id])).insertId,
  porInterno: async (lineaId, interno) => (await q('SELECT * FROM micro WHERE linea_id = ? AND interno = ?', [lineaId, interno]))[0],
};
