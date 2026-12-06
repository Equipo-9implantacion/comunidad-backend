const { Router } = require('express');
const ctrl = require('../controllers/usuario.controller');
const auth = require('../middlewares/auth');
const { soloAdmin } = require('../middlewares/roles');

const router = Router();

router.get('/usuarios', auth, soloAdmin, ctrl.listar);
router.post('/usuarios', auth, soloAdmin, ctrl.crear);
router.patch('/usuarios/:id/activo', auth, soloAdmin, ctrl.alternarActivo);
router.patch('/usuarios/:id/voceria', auth, soloAdmin, ctrl.cambiarVoceria);
router.patch('/usuarios/:id/clave', auth, soloAdmin, ctrl.restablecerClave);

// Cualquier usuario logueado cambia su propia clave
router.patch('/cuenta/clave', auth, ctrl.cambiarMiClave);

module.exports = router;
