const reportes = require('../services/reporteService');

exports.crear = async (req, res) => res.status(201).json(await reportes.crear(req.body));
exports.consultar = async (req, res) => res.json(await reportes.consultar(req.params.codigo));
exports.listar = async (req, res) => res.json(await reportes.listar(req.query.estado));
exports.revisados = async (req, res) => res.json(await reportes.revisados(req.query.linea));
exports.revisar = async (req, res) => res.json(await reportes.revisar(Number(req.params.id), req.usuario, req.body));
