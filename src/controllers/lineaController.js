const lineas = require('../services/lineaService');
const rutas = require('../services/rutaService');
const horarios = require('../services/horarioService');

const esAdmin = (req) => req.usuario?.rol === 'ADMIN';

exports.buscar = (req, res) => res.json(lineas.buscar(req.query.q, esAdmin(req)));
exports.detalle = (req, res) => res.json(lineas.detalle(Number(req.params.id), esAdmin(req)));
exports.incidentes = (req, res) => res.json(lineas.incidentes(Number(req.params.id), esAdmin(req)));
exports.crear = (req, res) => res.status(201).json(lineas.crear(req.body));
exports.actualizar = (req, res) => res.json(lineas.actualizar(Number(req.params.id), req.body));
exports.eliminar = (req, res) => { lineas.eliminar(Number(req.params.id)); res.json({ ok: true }); };
exports.agregarParada = (req, res) => res.status(201).json(rutas.agregarParada(Number(req.params.id), req.body));
exports.quitarParada = (req, res) => { rutas.quitarParada(Number(req.params.id)); res.json({ ok: true }); };
exports.horarios = (req, res) => res.json(horarios.reemplazar(Number(req.params.id), req.body.horarios));
