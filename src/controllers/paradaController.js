const paradas = require('../services/paradaService');

exports.listar = (req, res) => res.json(paradas.listar(req.query.q));
exports.detalle = (req, res) => res.json(paradas.detalle(Number(req.params.id), req.usuario?.rol === 'ADMIN'));
exports.crear = (req, res) => res.status(201).json(paradas.crear(req.body));
exports.actualizar = (req, res) => res.json(paradas.actualizar(Number(req.params.id), req.body));
exports.eliminar = (req, res) => { paradas.eliminar(Number(req.params.id)); res.json({ ok: true }); };
