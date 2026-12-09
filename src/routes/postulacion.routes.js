const { Router } = require('express');
const ctrl = require('../controllers/postulacion.controller');
const auth = require('../middlewares/auth');
const { soloAdmin } = require('../middlewares/roles');

const router = Router();


router.post('/postulaciones', ctrl.enviar);
router.get('/postulaciones/estado', ctrl.estado);


router.get('/postulaciones', auth, soloAdmin, ctrl.listar);
router.patch('/postulaciones/:id/aprobar', auth, soloAdmin, ctrl.aprobar);
router.patch('/postulaciones/:id/rechazar', auth, soloAdmin, ctrl.rechazar);

module.exports = router;
