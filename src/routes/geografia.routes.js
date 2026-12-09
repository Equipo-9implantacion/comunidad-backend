const { Router } = require('express');
const ctrl = require('../controllers/geografia.controller');

const router = Router();

// Públicas: sirven para elegir la comunidad en la pantalla de inicio
router.get('/estados', ctrl.estados);
router.get('/municipios', ctrl.municipios);
router.get('/parroquias', ctrl.parroquias);
router.get('/comunidades', ctrl.comunidades);
router.get('/comunidades/:id', ctrl.comunidad);

module.exports = router;
