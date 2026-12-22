const planificador = require('../services/planificadorService');

exports.planificar = (req, res) => res.json(planificador.planificar(req.query.origen, req.query.destino));
