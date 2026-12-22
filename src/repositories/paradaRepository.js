const { db } = require('../config/db');

module.exports = {
  listar: (q) => db.prepare('SELECT * FROM parada WHERE nombre LIKE ? OR zona LIKE ? ORDER BY nombre')
    .all(`%${q || ''}%`, `%${q || ''}%`),
  porId: (id) => db.prepare('SELECT * FROM parada WHERE id = ?').get(id),
  crear(p) {
    const r = db.prepare('INSERT INTO parada (nombre, zona, latitud, longitud) VALUES (?, ?, ?, ?)')
      .run(p.nombre, p.zona, p.latitud, p.longitud);
    return Number(r.lastInsertRowid);
  },
  actualizar: (id, p) => db.prepare('UPDATE parada SET nombre=?, zona=?, latitud=?, longitud=? WHERE id=?')
    .run(p.nombre, p.zona, p.latitud, p.longitud, id),
  eliminar: (id) => db.prepare('DELETE FROM parada WHERE id = ?').run(id),
  lineasQuePasan: (paradaId, soloActivas) => db.prepare(`
    SELECT DISTINCT l.id, l.numero, l.nombre, l.estado, r.sentido
    FROM recorrido r JOIN linea l ON l.id = r.linea_id
    WHERE r.parada_id = ? ${soloActivas ? "AND l.estado = 'ACTIVA'" : ''}
    ORDER BY CAST(l.numero AS INTEGER)`).all(paradaId),
  usadaEnLineaActiva: (paradaId) => db.prepare(`
    SELECT COUNT(*) AS n FROM recorrido r JOIN linea l ON l.id = r.linea_id
    WHERE r.parada_id = ? AND l.estado = 'ACTIVA'`).get(paradaId).n > 0,
  quitarDeRecorridos: (paradaId) => db.prepare('DELETE FROM recorrido WHERE parada_id = ?').run(paradaId),
};
