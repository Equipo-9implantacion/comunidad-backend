const { Router } = require('express');
const ctrl = require('../controllers/voceria.controller');

const router = Router();

router.get('/vocerias', ctrl.listar);

module.exports = router;
