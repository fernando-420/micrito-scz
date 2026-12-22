const express = require('express');
const { requiereAdmin } = require('../middlewares/auth');
const auth = require('../controllers/authController');
const linea = require('../controllers/lineaController');
const parada = require('../controllers/paradaController');
const plan = require('../controllers/planificadorController');
const inc = require('../controllers/incidenciaController');

const router = express.Router();

// Autenticación
router.post('/auth/login', auth.login);
router.post('/auth/logout', auth.logout);
router.get('/auth/me', auth.me);

// Consulta pública
router.get('/lineas', linea.buscar);
router.get('/lineas/:id', linea.detalle);
router.get('/paradas', parada.listar);
router.get('/paradas/:id', parada.detalle);
router.get('/planificar', plan.planificar);
router.post('/incidencias', inc.crear);

// Administración (RN-07)
router.post('/lineas', requiereAdmin, linea.crear);
router.put('/lineas/:id', requiereAdmin, linea.actualizar);
router.delete('/lineas/:id', requiereAdmin, linea.eliminar);
router.post('/lineas/:id/recorrido', requiereAdmin, linea.agregarParada);
router.delete('/recorrido/:id', requiereAdmin, linea.quitarParada);
router.post('/paradas', requiereAdmin, parada.crear);
router.put('/paradas/:id', requiereAdmin, parada.actualizar);
router.delete('/paradas/:id', requiereAdmin, parada.eliminar);
router.get('/incidencias', requiereAdmin, inc.listar);
router.patch('/incidencias/:id/estado', requiereAdmin, inc.cambiarEstado);

module.exports = router;
