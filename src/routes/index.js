const { Router } = require('express');

const router = Router();

router.use(require('./auth.routes'));
router.use(require('./geografia.routes'));
router.use(require('./voceria.routes'));
router.use(require('./comunicado.routes'));
router.use(require('./usuario.routes'));
router.use(require('./calle.routes'));
router.use(require('./censo.routes'));
router.use(require('./servicio.routes'));
router.use(require('./dashboard.routes'));
router.use(require('./postulacion.routes'));
router.use(require('./solicitud.routes'));
router.use(require('./region.routes'));

module.exports = router;
