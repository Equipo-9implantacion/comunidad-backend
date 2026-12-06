const { Router } = require('express');
const ctrl = require('../controllers/dashboard.controller');
const auth = require('../middlewares/auth');
const { staff } = require('../middlewares/roles');

const router = Router();

router.get('/dashboard', auth, staff, ctrl.resumen);

module.exports = router;
