const { db } = require('../config/db');

module.exports = {
  listar: (q) => db.prepare('SELECT * FROM parada WHERE nombre LIKE ? OR zona LIKE ? ORDER BY nombre')
    .all(`%${q || ''}%`, `%${q || ''}%`),
  porId: (id) => db.prepare('SELECT * FROM parada WHERE id = ?').get(id),
  crear(p) {
    const r = db.prepare('INSERT INTO parada (nombre, zona, latitud, longitud, tipo) VALUES (?, ?, ?, ?, ?)')
      .run(p.nombre, p.zona, p.latitud, p.longitud, p.tipo);
    return Number(r.lastInsertRowid);
  },
  actualizar: (id, p) => db.prepare('UPDATE parada SET nombre=?, zona=?, latitud=?, longitud=?, tipo=? WHERE id=?')
    .run(p.nombre, p.zona, p.latitud, p.longitud, p.tipo, id),
  eliminar: (id) => db.prepare('DELETE FROM parada WHERE id = ?').run(id),
  lineasQuePasan: (paradaId, soloActivas) => db.prepare(`
    SELECT DISTINCT l.id, l.numero, l.nombre, l.estado, r.sentido
    FROM ruta_parada rp JOIN ruta r ON r.id = rp.ruta_id JOIN linea l ON l.id = r.linea_id
    WHERE rp.parada_id = ? ${soloActivas ? "AND l.estado = 'ACTIVA'" : ''}
    ORDER BY CAST(l.numero AS INTEGER)`).all(paradaId),
  usadaEnLineaActiva: (paradaId) => db.prepare(`
    SELECT COUNT(*) AS n FROM ruta_parada rp JOIN ruta r ON r.id = rp.ruta_id JOIN linea l ON l.id = r.linea_id
    WHERE rp.parada_id = ? AND l.estado = 'ACTIVA'`).get(paradaId).n > 0,
  quitarDeRutas: (paradaId) => db.prepare('DELETE FROM ruta_parada WHERE parada_id = ?').run(paradaId),
};
