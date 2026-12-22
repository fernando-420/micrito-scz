const { db } = require('../config/db');

module.exports = {
  categorias: () => db.prepare('SELECT * FROM categoria_pasajero ORDER BY id').all(),
  categoriaPorId: (id) => db.prepare('SELECT * FROM categoria_pasajero WHERE id = ?').get(id),
  /** Todas las categorías con su tarifa (monto NULL si no hay tarifa registrada). */
  listar: () => db.prepare(`
    SELECT c.id AS categoria_id, c.nombre AS categoria, c.descripcion,
           t.monto, t.vigente_desde, t.norma_respaldo, t.fuente, t.actualizado_en
    FROM categoria_pasajero c LEFT JOIN tarifa t ON t.categoria_id = c.id ORDER BY c.id`).all(),
  porCategoria: (categoriaId) => db.prepare('SELECT * FROM tarifa WHERE categoria_id = ?').get(categoriaId),
  crear: (t) => Number(db.prepare('INSERT INTO tarifa (categoria_id, monto, vigente_desde, norma_respaldo, fuente) VALUES (?, ?, ?, ?, ?)')
    .run(t.categoria_id, t.monto, t.vigente_desde, t.norma_respaldo, t.fuente).lastInsertRowid),
  actualizar: (id, t) => db.prepare(`UPDATE tarifa SET monto=?, vigente_desde=?, norma_respaldo=?, fuente=?, actualizado_en=datetime('now','localtime') WHERE id=?`)
    .run(t.monto, t.vigente_desde, t.norma_respaldo, t.fuente, id),
  registrarHistorial: (tarifaId, anterior, nuevo, usuarioId) =>
    db.prepare('INSERT INTO historial_tarifa (tarifa_id, monto_anterior, monto_nuevo, usuario_id) VALUES (?, ?, ?, ?)')
      .run(tarifaId, anterior, nuevo, usuarioId),
  historial: (categoriaId) => db.prepare(`
    SELECT h.monto_anterior, h.monto_nuevo, h.fecha, u.nombre AS usuario
    FROM historial_tarifa h JOIN tarifa t ON t.id = h.tarifa_id JOIN usuario u ON u.id = h.usuario_id
    WHERE t.categoria_id = ? ORDER BY h.id DESC`).all(categoriaId),
};
