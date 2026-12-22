const { db } = require('../config/db');

module.exports = {
  deLinea: (lineaId) => db.prepare('SELECT * FROM ruta WHERE linea_id = ? ORDER BY sentido DESC').all(lineaId), // IDA, VUELTA
  paradasDeRuta: (rutaId) => db.prepare(`
    SELECT rp.id, rp.orden, p.id AS parada_id, p.nombre, p.zona, p.latitud, p.longitud, p.tipo
    FROM ruta_parada rp JOIN parada p ON p.id = rp.parada_id WHERE rp.ruta_id = ? ORDER BY rp.orden`).all(rutaId),
  obtenerOCrear(lineaId, sentido) {
    const r = db.prepare('SELECT * FROM ruta WHERE linea_id = ? AND sentido = ?').get(lineaId, sentido);
    if (r) return r;
    const id = Number(db.prepare('INSERT INTO ruta (linea_id, sentido) VALUES (?, ?)').run(lineaId, sentido).lastInsertRowid);
    return { id, linea_id: lineaId, sentido, trazado: null };
  },
  maxOrden: (rutaId) => db.prepare('SELECT COALESCE(MAX(orden),0) AS m FROM ruta_parada WHERE ruta_id=?').get(rutaId).m,
  existeOrden: (rutaId, orden) => !!db.prepare('SELECT 1 FROM ruta_parada WHERE ruta_id=? AND orden=?').get(rutaId, orden),
  existeParada: (rutaId, paradaId) => !!db.prepare('SELECT 1 FROM ruta_parada WHERE ruta_id=? AND parada_id=?').get(rutaId, paradaId),
  agregarParada(rutaId, paradaId, orden) {
    return Number(db.prepare('INSERT INTO ruta_parada (ruta_id, parada_id, orden) VALUES (?, ?, ?)')
      .run(rutaId, paradaId, orden).lastInsertRowid);
  },
  puntoPorId: (id) => db.prepare(`
    SELECT rp.*, r.linea_id, r.sentido FROM ruta_parada rp JOIN ruta r ON r.id = rp.ruta_id WHERE rp.id = ?`).get(id),
  quitarPunto: (id) => db.prepare('DELETE FROM ruta_parada WHERE id = ?').run(id),
  /** Mayor cantidad de paradas entre las rutas de la línea (para RN-02). */
  maxParadasLinea: (lineaId) => db.prepare(`
    SELECT COALESCE(MAX(n),0) AS m FROM (
      SELECT COUNT(*) AS n FROM ruta r JOIN ruta_parada rp ON rp.ruta_id = r.id WHERE r.linea_id = ? GROUP BY r.id)`)
    .get(lineaId).m,
  /** Líneas ACTIVAS que van de origen a destino en la misma ruta con origen antes que destino (RN-09, RN-10). */
  conectar: (origenId, destinoId) => db.prepare(`
    SELECT l.id, l.numero, l.nombre, l.operador, r.sentido,
           o.orden AS orden_origen, d.orden AS orden_destino, (d.orden - o.orden) AS paradas_de_viaje
    FROM ruta_parada o
    JOIN ruta_parada d ON d.ruta_id = o.ruta_id
    JOIN ruta r ON r.id = o.ruta_id
    JOIN linea l ON l.id = r.linea_id
    WHERE o.parada_id = ? AND d.parada_id = ? AND o.orden < d.orden AND l.estado = 'ACTIVA'
    ORDER BY paradas_de_viaje, CAST(l.numero AS INTEGER)`).all(origenId, destinoId),
};
