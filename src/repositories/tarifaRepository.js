const { q } = require('../config/db');

module.exports = {
  categorias: () => q('SELECT * FROM categoria_pasajero ORDER BY id'),
  categoriaPorNombre: async (nombre) => (await q('SELECT * FROM categoria_pasajero WHERE LOWER(nombre) = LOWER(?)', [nombre]))[0],
  crearCategoria: async (nombre, descripcion) => (await q('INSERT INTO categoria_pasajero (nombre, descripcion) VALUES (?, ?)', [nombre, descripcion])).insertId,
  categoriaPorId: async (id) => (await q('SELECT * FROM categoria_pasajero WHERE id = ?', [id]))[0],
  /** Todas las categorías con su tarifa (monto NULL si no hay tarifa registrada). */
  listar: () => q(`
    SELECT c.id AS categoria_id, c.nombre AS categoria, c.descripcion,
           t.monto, t.vigente_desde, t.norma_respaldo, t.fuente, t.actualizado_en
    FROM categoria_pasajero c LEFT JOIN tarifa t ON t.categoria_id = c.id ORDER BY c.id`),
  porCategoria: async (categoriaId) => (await q('SELECT * FROM tarifa WHERE categoria_id = ?', [categoriaId]))[0],
  crear: async (t) => (await q('INSERT INTO tarifa (categoria_id, monto, vigente_desde, norma_respaldo, fuente) VALUES (?, ?, ?, ?, ?)',
    [t.categoria_id, t.monto, t.vigente_desde, t.norma_respaldo, t.fuente])).insertId,
  actualizar: (id, t) => q('UPDATE tarifa SET monto=?, vigente_desde=?, norma_respaldo=?, fuente=?, actualizado_en=NOW() WHERE id=?',
    [t.monto, t.vigente_desde, t.norma_respaldo, t.fuente, id]),
  registrarHistorial: (tarifaId, anterior, nuevo, usuarioId) =>
    q('INSERT INTO historial_tarifa (tarifa_id, monto_anterior, monto_nuevo, usuario_id) VALUES (?, ?, ?, ?)', [tarifaId, anterior, nuevo, usuarioId]),
  historial: (categoriaId) => q(`
    SELECT h.monto_anterior, h.monto_nuevo, h.fecha, u.nombre AS usuario
    FROM historial_tarifa h JOIN tarifa t ON t.id = h.tarifa_id JOIN usuario u ON u.id = h.usuario_id
    WHERE t.categoria_id = ? ORDER BY h.id DESC`, [categoriaId]),
};
