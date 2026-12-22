const incidencias = require('../services/incidenciaService');

exports.crear = (req, res) => res.status(201).json(incidencias.crear(req.body));
exports.listar = (req, res) => res.json(incidencias.listar(req.query.estado));
exports.cambiarEstado = (req, res) => res.json(incidencias.cambiarEstado(Number(req.params.id), req.body.estado));
