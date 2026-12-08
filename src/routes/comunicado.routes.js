const { Router } = require('express');
const ctrl = require('../controllers/comunicado.controller');
const auth = require('../middlewares/auth');
const { staff } = require('../middlewares/roles');

const router = Router();


router.get('/comunicados', ctrl.listarPublicos);
router.get('/avisos', ctrl.avisos);


router.get('/panel/comunicados', auth, staff, ctrl.listarPanel);
router.post('/comunicados', auth, staff, ctrl.crear);
router.delete('/comunicados/:id', auth, staff, ctrl.borrar);

module.exports = router;
