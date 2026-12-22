const { db } = require('../config/db');

const AHORA = "datetime('now','localtime')";

module.exports = {
  buscar(q, soloActivas) {
    const like = `%${q || ''}%`;
    return db.prepare(`SELECT * FROM linea
      WHERE (numero LIKE ? OR nombre LIKE ?) ${soloActivas ? "AND estado = 'ACTIVA'" : ''}
      ORDER BY CAST(numero AS INTEGER), numero`).all(like, like);
  },
  porId: (id) => db.prepare('SELECT * FROM linea WHERE id = ?').get(id),
  porNumero: (numero) => db.prepare('SELECT * FROM linea WHERE numero = ?').get(numero),
  crear(l) {
    const r = db.prepare('INSERT INTO linea (numero, nombre, operador, fuente, estado) VALUES (?, ?, ?, ?, ?)')
      .run(l.numero, l.nombre, l.operador, l.fuente, l.estado);
    return Number(r.lastInsertRowid);
  },
  actualizar: (id, l) => db.prepare(`UPDATE linea SET numero=?, nombre=?, operador=?, fuente=?, estado=?, actualizado_en=${AHORA} WHERE id=?`)
    .run(l.numero, l.nombre, l.operador, l.fuente, l.estado, id),
  tocar: (id) => db.prepare(`UPDATE linea SET actualizado_en=${AHORA} WHERE id=?`).run(id),
  eliminar: (id) => db.prepare('DELETE FROM linea WHERE id = ?').run(id),
};
