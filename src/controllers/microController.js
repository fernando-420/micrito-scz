const micros = require('../services/microService');

exports.listar = async (_req, res) => res.json(await micros.listar());
exports.crear = async (req, res) => res.status(201).json(await micros.crear(req.body));
