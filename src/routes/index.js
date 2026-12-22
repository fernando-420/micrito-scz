const express = require('express');
const { requiereRol } = require('../middlewares/auth');
const auth = require('../controllers/authController');
const linea = require('../controllers/lineaController');
const parada = require('../controllers/paradaController');
const plan = require('../controllers/planificadorController');
const tarifa = require('../controllers/tarifaController');
const micro = require('../controllers/microController');
const reporte = require('../controllers/reporteController');

const router = express.Router();
const admin = requiereRol('ADMIN');
const revisor = requiereRol('REVISOR');

// CU14 – Autenticación del panel
router.post('/auth/login', auth.login);
router.post('/auth/logout', auth.logout);
router.get('/auth/me', auth.me);

// Consulta pública (CU01, CU02, CU03, CU04–CU07)
router.get('/lineas', linea.buscar);
router.get('/lineas/:id', linea.detalle);
router.get('/lineas/:id/incidentes', linea.incidentes);
router.get('/paradas', parada.listar);
router.get('/paradas/:id', parada.detalle);
router.get('/planificar', plan.planificar);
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
router.post('/tarifas', admin, tarifa.cargar);
router.get('/tarifas/:categoria/historial', admin, tarifa.historial);
router.get('/micros', admin, micro.listar);
router.post('/micros', admin, micro.crear);
router.get('/incidentes/revisados', requiereRol('ADMIN', 'REVISOR'), reporte.revisados);

// Revisor de reportes (CU13)
router.get('/reportes', revisor, reporte.listar);
router.patch('/reportes/:id/estado', revisor, reporte.revisar);

module.exports = router;
