const micros = require('../services/microService');

exports.listar = (_req, res) => res.json(micros.listar());
exports.crear = (req, res) => res.status(201).json(micros.crear(req.body));
