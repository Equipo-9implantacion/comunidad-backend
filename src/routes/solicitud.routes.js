const { Router } = require('express');
const ctrl = require('../controllers/solicitud.controller');
const auth = require('../middlewares/auth');
const { regional } = require('../middlewares/roles');

const router = Router();

// Públicas: cualquier persona puede pedir el registro de su comunidad
router.post('/solicitudes-comunidad', ctrl.enviar);
router.get('/solicitudes-comunidad/estado', ctrl.estado);

// Las responde el admin regional de esa región (o el superadmin)
router.get('/regional/solicitudes', auth, regional, ctrl.listar);
router.patch('/regional/solicitudes/:id/aprobar', auth, regional, ctrl.aprobar);
router.patch('/regional/solicitudes/:id/rechazar', auth, regional, ctrl.rechazar);

module.exports = router;
