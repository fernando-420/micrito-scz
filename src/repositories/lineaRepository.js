const { db } = require('../config/db');

module.exports = {
  buscar(q, soloActivas) {
    const like = `%${q || ''}%`;
    const sql = `SELECT * FROM linea
                 WHERE (numero LIKE ? OR nombre LIKE ?) ${soloActivas ? "AND estado = 'ACTIVA'" : ''}
                 ORDER BY CAST(numero AS INTEGER), numero`;
    return db.prepare(sql).all(like, like);
  },
  porId: (id) => db.prepare('SELECT * FROM linea WHERE id = ?').get(id),
  porNumero: (numero) => db.prepare('SELECT * FROM linea WHERE numero = ?').get(numero),
  crear(l) {
    const r = db.prepare(`INSERT INTO linea (numero, nombre, tarifa, hora_inicio, hora_fin, frecuencia_min, estado)
                          VALUES (?, ?, ?, ?, ?, ?, ?)`)
      .run(l.numero, l.nombre, l.tarifa, l.hora_inicio, l.hora_fin, l.frecuencia_min, l.estado);
    return Number(r.lastInsertRowid);
  },
  actualizar(id, l) {
    db.prepare(`UPDATE linea SET numero=?, nombre=?, tarifa=?, hora_inicio=?, hora_fin=?, frecuencia_min=?, estado=?
                WHERE id=?`)
      .run(l.numero, l.nombre, l.tarifa, l.hora_inicio, l.hora_fin, l.frecuencia_min, l.estado, id);
  },
  eliminar: (id) => db.prepare('DELETE FROM linea WHERE id = ?').run(id),
};
