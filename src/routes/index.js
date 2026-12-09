const { Router } = require('express');

const router = Router();

router.use(require('./auth.routes'));
<<<<<<< HEAD
router.use(require('./geografia.routes'));
=======
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
router.use(require('./voceria.routes'));
router.use(require('./comunicado.routes'));
router.use(require('./usuario.routes'));
router.use(require('./calle.routes'));
router.use(require('./censo.routes'));
router.use(require('./servicio.routes'));
router.use(require('./dashboard.routes'));
router.use(require('./postulacion.routes'));
<<<<<<< HEAD
router.use(require('./solicitud.routes'));
router.use(require('./region.routes'));
=======
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be

module.exports = router;
