const { q } = require('../config/db');

module.exports = {
  listar: (texto) => q('SELECT * FROM parada WHERE nombre LIKE ? OR zona LIKE ? ORDER BY nombre', [`%${texto || ''}%`, `%${texto || ''}%`]),
  porId: async (id) => (await q('SELECT * FROM parada WHERE id = ?', [id]))[0],
  async crear(p) {
    const r = await q('INSERT INTO parada (nombre, zona, latitud, longitud, tipo) VALUES (?, ?, ?, ?, ?)',
      [p.nombre, p.zona, p.latitud, p.longitud, p.tipo]);
    return r.insertId;
  },
  actualizar: (id, p) => q('UPDATE parada SET nombre=?, zona=?, latitud=?, longitud=?, tipo=? WHERE id=?',
    [p.nombre, p.zona, p.latitud, p.longitud, p.tipo, id]),
  eliminar: (id) => q('DELETE FROM parada WHERE id = ?', [id]),
  lineasQuePasan: (paradaId, soloActivas) => q(`
    SELECT DISTINCT l.id, l.numero, l.nombre, l.estado, r.sentido
    FROM ruta_parada rp JOIN ruta r ON r.id = rp.ruta_id JOIN linea l ON l.id = r.linea_id
    WHERE rp.parada_id = ? ${soloActivas ? "AND l.estado = 'ACTIVA'" : ''}
    ORDER BY l.numero, r.sentido`, [paradaId]),
  lineasPorParada: (soloActivas) => q(`
    SELECT DISTINCT rp.parada_id, l.id, l.numero, l.nombre, l.estado
    FROM ruta_parada rp JOIN ruta r ON r.id = rp.ruta_id JOIN linea l ON l.id = r.linea_id
    ${soloActivas ? "WHERE l.estado = 'ACTIVA'" : ''}
    ORDER BY CAST(l.numero AS UNSIGNED), l.numero`),
  async usadaEnLineaActiva(paradaId) {
    const [r] = await q(`SELECT COUNT(*) AS n FROM ruta_parada rp JOIN ruta r ON r.id = rp.ruta_id JOIN linea l ON l.id = r.linea_id
      WHERE rp.parada_id = ? AND l.estado = 'ACTIVA'`, [paradaId]);
    return r.n > 0;
  },
  quitarDeRutas: (paradaId) => q('DELETE FROM ruta_parada WHERE parada_id = ?', [paradaId]),
};
