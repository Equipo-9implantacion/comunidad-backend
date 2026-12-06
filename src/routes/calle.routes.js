const { Router } = require('express');
const ctrl = require('../controllers/calle.controller');
const auth = require('../middlewares/auth');
const { soloAdmin, staff } = require('../middlewares/roles');

const router = Router();

router.get('/calles', auth, staff, ctrl.listar);
router.post('/calles', auth, soloAdmin, ctrl.crear);

module.exports = router;
