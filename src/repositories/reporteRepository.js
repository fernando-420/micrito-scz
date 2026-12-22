const { db } = require('../config/db');

// Columnas públicas: nunca incluyen "contacto" (RNF13)
const PUBLICAS = `r.id, r.codigo, r.tipo, r.fecha_suceso, r.descripcion, r.estado, r.observacion, r.fecha_registro,
                  r.fecha_revision, r.tipo_incidente, r.lugar, l.numero AS linea_numero`;

module.exports = {
  existeCodigo: (codigo) => !!db.prepare('SELECT 1 FROM reporte WHERE codigo = ?').get(codigo),
  crear(r) {
    return Number(db.prepare(`INSERT INTO reporte
      (codigo, tipo, linea_id, fecha_suceso, descripcion, contacto, hora_cobro, monto_cobrado, categoria_id, tipo_incidente, lugar)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(r.codigo, r.tipo, r.linea_id, r.fecha_suceso, r.descripcion, r.contacto, r.hora_cobro, r.monto_cobrado,
        r.categoria_id, r.tipo_incidente, r.lugar).lastInsertRowid);
  },
  porId: (id) => db.prepare('SELECT * FROM reporte WHERE id = ?').get(id),
  porCodigo: (codigo) => db.prepare(`SELECT ${PUBLICAS} FROM reporte r JOIN linea l ON l.id = r.linea_id WHERE r.codigo = ?`).get(codigo),
  /** Bandeja del revisor: incluye el contacto (solo visible para ese rol). */
  listar: (estado) => db.prepare(`SELECT ${PUBLICAS}, r.contacto, r.hora_cobro, r.monto_cobrado
      FROM reporte r JOIN linea l ON l.id = r.linea_id ${estado ? 'WHERE r.estado = ?' : ''} ORDER BY r.id DESC`)
    .all(...(estado ? [estado] : [])),
  incidentesVerificados: (lineaId) => db.prepare(`SELECT r.codigo, r.fecha_suceso, r.tipo_incidente, r.lugar, r.descripcion, r.fecha_revision
      FROM reporte r WHERE r.linea_id = ? AND r.tipo = 'INCIDENTE' AND r.estado = 'VERIFICADO' ORDER BY r.fecha_suceso DESC`).all(lineaId),
  incidentesRevisados: (lineaId) => db.prepare(`SELECT ${PUBLICAS} FROM reporte r JOIN linea l ON l.id = r.linea_id
      WHERE r.tipo = 'INCIDENTE' AND r.estado <> 'PENDIENTE' ${lineaId ? 'AND r.linea_id = ?' : ''} ORDER BY l.numero, r.fecha_suceso DESC`)
    .all(...(lineaId ? [lineaId] : [])),
  revisar: (id, estado, observacion, usuarioId) => db.prepare(
    `UPDATE reporte SET estado=?, observacion=?, revisado_por=?, fecha_revision=datetime('now','localtime') WHERE id=?`)
    .run(estado, observacion, usuarioId, id),
};
