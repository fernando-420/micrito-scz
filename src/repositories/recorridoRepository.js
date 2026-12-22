const { db } = require('../config/db');

module.exports = {
  deLinea: (lineaId) => db.prepare(`
    SELECT r.id, r.sentido, r.orden, p.id AS parada_id, p.nombre, p.zona, p.latitud, p.longitud
    FROM recorrido r JOIN parada p ON p.id = r.parada_id
    WHERE r.linea_id = ? ORDER BY r.sentido DESC, r.orden`).all(lineaId),   // 'IDA' antes que 'VUELTA'
  porId: (id) => db.prepare('SELECT * FROM recorrido WHERE id = ?').get(id),
  contar: (lineaId, sentido) => db.prepare('SELECT COUNT(*) AS n FROM recorrido WHERE linea_id=? AND sentido=?')
    .get(lineaId, sentido).n,
  maxOrden: (lineaId, sentido) => db.prepare('SELECT COALESCE(MAX(orden),0) AS m FROM recorrido WHERE linea_id=? AND sentido=?')
    .get(lineaId, sentido).m,
  existeOrden: (lineaId, sentido, orden) => !!db.prepare('SELECT 1 FROM recorrido WHERE linea_id=? AND sentido=? AND orden=?')
    .get(lineaId, sentido, orden),
  existeParada: (lineaId, sentido, paradaId) => !!db.prepare('SELECT 1 FROM recorrido WHERE linea_id=? AND sentido=? AND parada_id=?')
    .get(lineaId, sentido, paradaId),
  agregar(lineaId, paradaId, sentido, orden) {
    const r = db.prepare('INSERT INTO recorrido (linea_id, parada_id, sentido, orden) VALUES (?, ?, ?, ?)')
      .run(lineaId, paradaId, sentido, orden);
    return Number(r.lastInsertRowid);
  },
  eliminar: (id) => db.prepare('DELETE FROM recorrido WHERE id = ?').run(id),
  /** Líneas ACTIVAS que van de origen a destino en el mismo sentido con origen antes que destino (RN-09, RN-10). */
  conectar: (origenId, destinoId) => db.prepare(`
    SELECT l.id, l.numero, l.nombre, l.tarifa, l.hora_inicio, l.hora_fin, l.frecuencia_min,
           o.sentido, o.orden AS orden_origen, d.orden AS orden_destino,
           (d.orden - o.orden) AS paradas_de_viaje
    FROM recorrido o
    JOIN recorrido d ON d.linea_id = o.linea_id AND d.sentido = o.sentido
    JOIN linea l ON l.id = o.linea_id
    WHERE o.parada_id = ? AND d.parada_id = ? AND o.orden < d.orden AND l.estado = 'ACTIVA'
    ORDER BY paradas_de_viaje, CAST(l.numero AS INTEGER)`).all(origenId, destinoId),
};
