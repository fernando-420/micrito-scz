const { q } = require('../config/db');

// Columnas públicas: nunca incluyen "contacto" (RNF13)
const PUBLICAS = `r.id, r.codigo, r.tipo, r.fecha_suceso, r.descripcion, r.estado, r.observacion, r.fecha_registro,
                  r.fecha_revision, r.tipo_incidente, r.lugar, r.interno, l.numero AS linea_numero`;

module.exports = {
  existeCodigo: async (codigo) => (await q('SELECT 1 FROM reporte WHERE codigo = ?', [codigo])).length > 0,
  crear: async (r) => (await q(`INSERT INTO reporte
      (codigo, tipo, linea_id, fecha_suceso, descripcion, contacto, interno, hora_cobro, monto_cobrado, categoria_id, tipo_incidente, lugar)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [r.codigo, r.tipo, r.linea_id, r.fecha_suceso, r.descripcion, r.contacto, r.interno, r.hora_cobro, r.monto_cobrado,
      r.categoria_id, r.tipo_incidente, r.lugar])).insertId,
  porId: async (id) => (await q('SELECT * FROM reporte WHERE id = ?', [id]))[0],
  porCodigo: async (codigo) => (await q(`SELECT ${PUBLICAS} FROM reporte r JOIN linea l ON l.id = r.linea_id WHERE r.codigo = ?`, [codigo]))[0],
  /** Bandeja del revisor: incluye el contacto (solo visible para ese rol). */
  listar: (estado) => q(`SELECT ${PUBLICAS}, r.contacto, r.hora_cobro, r.monto_cobrado, m.placa AS micro_placa
      FROM reporte r JOIN linea l ON l.id = r.linea_id LEFT JOIN micro m ON m.linea_id = r.linea_id AND m.interno = r.interno ${estado ? 'WHERE r.estado = ?' : ''} ORDER BY r.id DESC`, estado ? [estado] : []),
  incidentesVerificados: (lineaId) => q(`SELECT r.codigo, r.fecha_suceso, r.tipo_incidente, r.lugar, r.descripcion, r.fecha_revision
      FROM reporte r WHERE r.linea_id = ? AND r.tipo = 'INCIDENTE' AND r.estado = 'VERIFICADO' ORDER BY r.fecha_suceso DESC`, [lineaId]),
  incidentesRevisados: (lineaId) => q(`SELECT ${PUBLICAS} FROM reporte r JOIN linea l ON l.id = r.linea_id
      WHERE r.tipo = 'INCIDENTE' AND r.estado <> 'PENDIENTE' ${lineaId ? 'AND r.linea_id = ?' : ''}
      ORDER BY CAST(l.numero AS UNSIGNED), r.fecha_suceso DESC`, lineaId ? [lineaId] : []),
  revisar: (id, estado, observacion, usuarioId) =>
    q('UPDATE reporte SET estado=?, observacion=?, revisado_por=?, fecha_revision=NOW() WHERE id=?', [estado, observacion, usuarioId, id]),
};
