const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');

function auth(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  try {
<<<<<<< HEAD
    const user = jwt.verify(token, jwtSecret);
    // Cada rol debe traer su alcance. Tokens viejos no sirven: hay que volver a entrar.
    const ok =
      user.rol === 'superadmin' ||
      (user.rol === 'admin_regional' && user.id_region) ||
      (['administrador', 'vocero', 'habitante'].includes(user.rol) && user.id_comunidad);
    if (!ok) throw new Error('token sin alcance');
    req.user = user;
=======
    req.user = jwt.verify(token, jwtSecret);
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
    next();
  } catch {
    res.status(401).json({ error: 'No autorizado' });
  }
}

module.exports = auth;
