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
};
