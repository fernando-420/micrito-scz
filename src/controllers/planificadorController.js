const planificador = require('../services/planificadorService');

exports.planificar = async (req, res) => res.json(await planificador.planificar(req.query.origen, req.query.destino));
exports.cercaDeMi = async (req, res) => res.json(await planificador.cercaDeMi(req.query.lat, req.query.lng, req.query.destino));
