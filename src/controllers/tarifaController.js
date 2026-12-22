const tarifas = require('../services/tarifaService');

exports.categorias = (_req, res) => res.json(tarifas.categorias());
// GET /tarifas -> todas las categorías; GET /tarifas?categoria=1 -> una sola
exports.consultar = (req, res) => res.json(req.query.categoria ? tarifas.porCategoria(req.query.categoria) : tarifas.listar());
exports.cargar = (req, res) => res.status(201).json(tarifas.cargar(req.usuario.id, req.body));
exports.historial = (req, res) => res.json(tarifas.historial(req.params.categoria));
