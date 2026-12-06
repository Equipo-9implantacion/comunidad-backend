const { Router } = require('express');
const ctrl = require('../controllers/comunicado.controller');
const auth = require('../middlewares/auth');
const { staff } = require('../middlewares/roles');

const router = Router();

// Públicas (las ve cualquier visitante)
router.get('/comunicados', ctrl.listarPublicos);
router.get('/avisos', ctrl.avisos);

// Panel (administrador y voceros)
router.get('/panel/comunicados', auth, staff, ctrl.listarPanel);
router.post('/comunicados', auth, staff, ctrl.crear);
router.delete('/comunicados/:id', auth, staff, ctrl.borrar);

module.exports = router;
