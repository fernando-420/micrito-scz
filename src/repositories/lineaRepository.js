const { q } = require('../config/db');

module.exports = {
  buscar(texto, soloActivas) {
    const like = `%${texto || ''}%`;
    return q(`SELECT * FROM linea
      WHERE (numero LIKE ? OR nombre LIKE ?) ${soloActivas ? "AND estado = 'ACTIVA'" : ''}
      ORDER BY CAST(numero AS UNSIGNED), numero`, [like, like]);
  },
  porId: async (id) => (await q('SELECT * FROM linea WHERE id = ?', [id]))[0],
  porNumero: async (numero) => (await q('SELECT * FROM linea WHERE numero = ?', [numero]))[0],
  async crear(l) {
    const r = await q('INSERT INTO linea (numero, nombre, operador, fuente, estado) VALUES (?, ?, ?, ?, ?)',
      [l.numero, l.nombre, l.operador, l.fuente, l.estado]);
    return r.insertId;
  },
  actualizar: (id, l) => q('UPDATE linea SET numero=?, nombre=?, operador=?, fuente=?, estado=?, actualizado_en=NOW() WHERE id=?',
    [l.numero, l.nombre, l.operador, l.fuente, l.estado, id]),
  tocar: (id) => q('UPDATE linea SET actualizado_en=NOW() WHERE id=?', [id]),
  eliminar: (id) => q('DELETE FROM linea WHERE id = ?', [id]),
};
