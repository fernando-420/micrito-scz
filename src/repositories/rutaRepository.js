const { q } = require('../config/db');

module.exports = {
  deLinea: (lineaId) => q('SELECT * FROM ruta WHERE linea_id = ? ORDER BY sentido ASC', [lineaId]), // IDA, VUELTA
  paradasDeRuta: (rutaId) => q(`
    SELECT rp.id, rp.orden, p.id AS parada_id, p.nombre, p.zona, p.latitud, p.longitud, p.tipo
    FROM ruta_parada rp JOIN parada p ON p.id = rp.parada_id WHERE rp.ruta_id = ? ORDER BY rp.orden`, [rutaId]),
  async obtenerOCrear(lineaId, sentido) {
    const [r] = await q('SELECT * FROM ruta WHERE linea_id = ? AND sentido = ?', [lineaId, sentido]);
    if (r) return r;
    const ins = await q('INSERT INTO ruta (linea_id, sentido) VALUES (?, ?)', [lineaId, sentido]);
    return { id: ins.insertId, linea_id: lineaId, sentido, trazado: null };
  },
  maxOrden: async (rutaId) => (await q('SELECT COALESCE(MAX(orden),0) AS m FROM ruta_parada WHERE ruta_id=?', [rutaId]))[0].m,
  existeOrden: async (rutaId, orden) => (await q('SELECT 1 FROM ruta_parada WHERE ruta_id=? AND orden=?', [rutaId, orden])).length > 0,
  existeParada: async (rutaId, paradaId) => (await q('SELECT 1 FROM ruta_parada WHERE ruta_id=? AND parada_id=?', [rutaId, paradaId])).length > 0,
  agregarParada: async (rutaId, paradaId, orden) =>
    (await q('INSERT INTO ruta_parada (ruta_id, parada_id, orden) VALUES (?, ?, ?)', [rutaId, paradaId, orden])).insertId,
  puntoPorId: async (id) => (await q(`
    SELECT rp.*, r.linea_id, r.sentido FROM ruta_parada rp JOIN ruta r ON r.id = rp.ruta_id WHERE rp.id = ?`, [id]))[0],
  quitarPunto: (id) => q('DELETE FROM ruta_parada WHERE id = ?', [id]),
  /** Mayor cantidad de paradas entre las rutas de la línea (para RN-02). */
  maxParadasLinea: async (lineaId) => (await q(`
    SELECT COALESCE(MAX(n),0) AS m FROM (
      SELECT COUNT(*) AS n FROM ruta r JOIN ruta_parada rp ON rp.ruta_id = r.id WHERE r.linea_id = ? GROUP BY r.id) t`, [lineaId]))[0].m,
  /** Líneas ACTIVAS que van de origen a destino en la misma ruta con origen antes que destino (RN-09, RN-10). */
  conectar: (origenId, destinoId) => q(`
    SELECT l.id, l.numero, l.nombre, l.operador, r.sentido,
           o.orden AS orden_origen, d.orden AS orden_destino, (d.orden - o.orden) AS paradas_de_viaje
    FROM ruta_parada o
    JOIN ruta_parada d ON d.ruta_id = o.ruta_id
    JOIN ruta r ON r.id = o.ruta_id
    JOIN linea l ON l.id = r.linea_id
    WHERE o.parada_id = ? AND d.parada_id = ? AND o.orden < d.orden AND l.estado = 'ACTIVA'
    ORDER BY paradas_de_viaje, CAST(l.numero AS UNSIGNED)`, [origenId, destinoId]),
  /**
   * Viajes con UN transbordo: línea A (origen -> parada de transbordo) y línea B (parada de transbordo -> destino).
   * La parada de transbordo es la misma parada física en ambas rutas; ambas líneas ACTIVAS y distintas (RN-09, RN-10).
   */
  conectarConTransbordo: (origenId, destinoId) => q(`
    SELECT la.id AS a_id, la.numero AS a_numero, la.nombre AS a_nombre, ra.sentido AS a_sentido, (xa.orden - oa.orden) AS a_paradas,
           lb.id AS b_id, lb.numero AS b_numero, lb.nombre AS b_nombre, rb.sentido AS b_sentido, (db.orden - xb.orden) AS b_paradas,
           p.id AS transbordo_id, p.nombre AS transbordo_nombre, p.zona AS transbordo_zona, p.latitud AS transbordo_lat, p.longitud AS transbordo_lng,
           ((xa.orden - oa.orden) + (db.orden - xb.orden)) AS paradas_total
    FROM ruta_parada oa
    JOIN ruta ra ON ra.id = oa.ruta_id
    JOIN linea la ON la.id = ra.linea_id AND la.estado = 'ACTIVA'
    JOIN ruta_parada xa ON xa.ruta_id = oa.ruta_id AND xa.orden > oa.orden
    JOIN parada p ON p.id = xa.parada_id
    JOIN ruta_parada xb ON xb.parada_id = xa.parada_id
    JOIN ruta rb ON rb.id = xb.ruta_id
    JOIN linea lb ON lb.id = rb.linea_id AND lb.estado = 'ACTIVA' AND lb.id <> la.id
    JOIN ruta_parada db ON db.ruta_id = xb.ruta_id AND db.orden > xb.orden AND db.parada_id = ?
    WHERE oa.parada_id = ? AND xa.parada_id <> ?
    ORDER BY paradas_total, CAST(la.numero AS UNSIGNED), CAST(lb.numero AS UNSIGNED)`, [destinoId, origenId, destinoId]),
};
