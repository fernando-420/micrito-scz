const planificador = require('../services/planificadorService');

exports.planificar = async (req, res) => res.json(await planificador.planificar(req.query.origen, req.query.destino));
