const express = require('express');
const { requiereRol } = require('../middlewares/auth');
// Los controladores son async: se envuelven para que cualquier error llegue al manejador de errores
const wrap = (mod) => Object.fromEntries(Object.entries(mod).map(([k, fn]) => [k, (req, res, next) => fn(req, res).catch(next)]));
const auth = wrap(require('../controllers/authController'));
const linea = wrap(require('../controllers/lineaController'));
const parada = wrap(require('../controllers/paradaController'));
const plan = wrap(require('../controllers/planificadorController'));
const tarifa = wrap(require('../controllers/tarifaController'));
const micro = wrap(require('../controllers/microController'));
const reporte = wrap(require('../controllers/reporteController'));

const router = express.Router();
const admin = requiereRol('ADMIN');
const revisor = requiereRol('REVISOR');

// CU14 – Autenticación del panel
router.post('/auth/login', auth.login);
router.get('/auth/config', auth.config);
router.post('/auth/google', auth.google);
router.post('/auth/logout', auth.logout);
router.get('/auth/me', auth.me);

// Consulta pública (CU01, CU02, CU03, CU04–CU07)
router.get('/lineas', linea.buscar);
router.get('/lineas/:id', linea.detalle);
router.get('/lineas/:id/incidentes', linea.incidentes);
router.get('/paradas', parada.listar);
router.get('/paradas/:id', parada.detalle);
router.get('/planificar', plan.planificar);
router.get('/cerca-de-mi', plan.cercaDeMi);
router.get('/categorias', tarifa.categorias);
router.get('/tarifas', tarifa.consultar);
router.post('/reportes', reporte.crear);
router.get('/reportes/:codigo', reporte.consultar);

// Administrador autorizado (CU08–CU11)
router.post('/lineas', admin, linea.crear);
router.put('/lineas/:id', admin, linea.actualizar);
router.delete('/lineas/:id', admin, linea.eliminar);
router.put('/lineas/:id/horarios', admin, linea.horarios);
router.post('/lineas/:id/paradas', admin, linea.agregarParada);
router.delete('/ruta-paradas/:id', admin, linea.quitarParada);
router.post('/paradas', admin, parada.crear);
router.put('/paradas/:id', admin, parada.actualizar);
router.delete('/paradas/:id', admin, parada.eliminar);
router.post('/categorias', admin, tarifa.crearCategoria);
router.post('/tarifas', admin, tarifa.cargar);
router.get('/tarifas/:categoria/historial', admin, tarifa.historial);
router.get('/micros', admin, micro.listar);
router.post('/micros', admin, micro.crear);
router.get('/incidentes/revisados', requiereRol('ADMIN', 'REVISOR'), reporte.revisados);

// Revisor de reportes (CU13)
router.get('/reportes', revisor, reporte.listar);
router.patch('/reportes/:id/estado', revisor, reporte.revisar);

module.exports = router;
