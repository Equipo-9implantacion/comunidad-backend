const { Router } = require('express');
const ctrl = require('../controllers/region.controller');
const auth = require('../middlewares/auth');
const { regional, soloSuper } = require('../middlewares/roles');

const router = Router();

router.get('/regional/comunidades', auth, regional, ctrl.comunidades);

router.get('/super/regiones', auth, soloSuper, ctrl.regiones);
router.get('/super/regionales', auth, soloSuper, ctrl.listarRegionales);
router.post('/super/regionales', auth, soloSuper, ctrl.crearRegional);
router.patch('/super/regionales/:id/activo', auth, soloSuper, ctrl.alternarActivoRegional);

module.exports = router;
