const { db } = require('../config/db');

module.exports = {
  listar: () => db.prepare(`SELECT m.*, l.numero AS linea_numero FROM micro m LEFT JOIN linea l ON l.id = m.linea_id ORDER BY m.id`).all(),
  porId: (id) => db.prepare('SELECT * FROM micro WHERE id = ?').get(id),
  porPlaca: (placa) => db.prepare('SELECT * FROM micro WHERE placa = ?').get(placa),
  crear: (m) => Number(db.prepare('INSERT INTO micro (placa, capacidad_maxima, estado, linea_id) VALUES (?, ?, ?, ?)')
    .run(m.placa, m.capacidad_maxima, m.estado, m.linea_id).lastInsertRowid),
};
