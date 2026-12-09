const { Router } = require('express');
const ctrl = require('../controllers/censo.controller');
const auth = require('../middlewares/auth');
const { staff } = require('../middlewares/roles');

const router = Router();

router.get('/censo/viviendas', auth, staff, ctrl.listarViviendas);
router.post('/censo/viviendas', auth, staff, ctrl.crearVivienda);
router.get('/censo/habitantes', auth, staff, ctrl.listarHabitantes);
router.post('/censo/habitantes', auth, staff, ctrl.crearHabitante);

module.exports = router;
