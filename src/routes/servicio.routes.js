const { Router } = require('express');
const ctrl = require('../controllers/servicio.controller');
const auth = require('../middlewares/auth');
const { staff } = require('../middlewares/roles');

const router = Router();

router.get('/servicios', auth, staff, ctrl.listarServicios);
router.post('/servicios', auth, staff, ctrl.crearServicio);
router.get('/necesidades', auth, staff, ctrl.listarNecesidades);
router.post('/necesidades', auth, staff, ctrl.crearNecesidad);
router.patch('/necesidades/:id/estado', auth, staff, ctrl.alternarEstado);

module.exports = router;
