const reportes = require('../services/reporteService');

exports.crear = (req, res) => res.status(201).json(reportes.crear(req.body));
exports.consultar = (req, res) => res.json(reportes.consultar(req.params.codigo));
exports.listar = (req, res) => res.json(reportes.listar(req.query.estado));
exports.revisados = (req, res) => res.json(reportes.revisados(req.query.linea));
exports.revisar = (req, res) => res.json(reportes.revisar(Number(req.params.id), req.usuario, req.body));
