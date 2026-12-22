const lineas = require('../services/lineaService');
const recorridos = require('../services/recorridoService');

const esAdmin = (req) => !!req.usuario;

exports.buscar = (req, res) => res.json(lineas.buscar(req.query.q, esAdmin(req)));
exports.detalle = (req, res) => res.json(lineas.detalle(Number(req.params.id), esAdmin(req)));
exports.crear = (req, res) => res.status(201).json(lineas.crear(req.body));
exports.actualizar = (req, res) => res.json(lineas.actualizar(Number(req.params.id), req.body));
exports.eliminar = (req, res) => { lineas.eliminar(Number(req.params.id)); res.json({ ok: true }); };
exports.agregarParada = (req, res) => res.status(201).json(recorridos.agregar(Number(req.params.id), req.body));
exports.quitarParada = (req, res) => { recorridos.quitar(Number(req.params.id)); res.json({ ok: true }); };
