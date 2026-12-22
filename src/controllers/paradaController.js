const paradas = require('../services/paradaService');

exports.listar = async (req, res) => res.json(await paradas.listar(req.query.q, req.usuario?.rol === 'ADMIN'));
exports.detalle = async (req, res) => res.json(await paradas.detalle(Number(req.params.id), req.usuario?.rol === 'ADMIN'));
exports.crear = async (req, res) => res.status(201).json(await paradas.crear(req.body));
exports.actualizar = async (req, res) => res.json(await paradas.actualizar(Number(req.params.id), req.body));
exports.eliminar = async (req, res) => { await paradas.eliminar(Number(req.params.id)); res.json({ ok: true }); };
