const tarifas = require('../services/tarifaService');

exports.categorias = async (_req, res) => res.json(await tarifas.categorias());
exports.crearCategoria = async (req, res) => res.status(201).json(await tarifas.crearCategoria(req.body));
// GET /tarifas -> todas las categorías; GET /tarifas?categoria=1 -> una sola
exports.consultar = async (req, res) => res.json(req.query.categoria ? await tarifas.porCategoria(req.query.categoria) : await tarifas.listar());
exports.cargar = async (req, res) => res.status(201).json(await tarifas.cargar(req.usuario.id, req.body));
exports.historial = async (req, res) => res.json(await tarifas.historial(req.params.categoria));
