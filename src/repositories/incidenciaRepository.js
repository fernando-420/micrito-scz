const { db } = require('../config/db');

module.exports = {
  listar: (estado) => db.prepare(`
    SELECT i.*, l.numero AS linea_numero FROM incidencia i JOIN linea l ON l.id = i.linea_id
    ${estado ? 'WHERE i.estado = ?' : ''} ORDER BY i.id DESC`).all(...(estado ? [estado] : [])),
  porId: (id) => db.prepare('SELECT * FROM incidencia WHERE id = ?').get(id),
  crear(i) {
    const r = db.prepare('INSERT INTO incidencia (linea_id, tipo, descripcion, contacto) VALUES (?, ?, ?, ?)')
      .run(i.linea_id, i.tipo, i.descripcion, i.contacto || null);
    return Number(r.lastInsertRowid);
  },
  cambiarEstado: (id, estado) => db.prepare('UPDATE incidencia SET estado = ? WHERE id = ?').run(estado, id),
};
