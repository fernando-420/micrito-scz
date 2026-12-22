const lineas = require('../services/lineaService');
const rutas = require('../services/rutaService');
const horarios = require('../services/horarioService');

const esAdmin = (req) => req.usuario?.rol === 'ADMIN';

exports.buscar = async (req, res) => res.json(await lineas.buscar(req.query.q, esAdmin(req)));
exports.detalle = async (req, res) => res.json(await lineas.detalle(Number(req.params.id), esAdmin(req)));
exports.incidentes = async (req, res) => res.json(await lineas.incidentes(Number(req.params.id), esAdmin(req)));
exports.crear = async (req, res) => res.status(201).json(await lineas.crear(req.body));
exports.actualizar = async (req, res) => res.json(await lineas.actualizar(Number(req.params.id), req.body));
exports.eliminar = async (req, res) => { await lineas.eliminar(Number(req.params.id)); res.json({ ok: true }); };
exports.agregarParada = async (req, res) => res.status(201).json(await rutas.agregarParada(Number(req.params.id), req.body));
exports.quitarParada = async (req, res) => { await rutas.quitarParada(Number(req.params.id)); res.json({ ok: true }); };
exports.horarios = async (req, res) => res.json(await horarios.reemplazar(Number(req.params.id), req.body.horarios));
