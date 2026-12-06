const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');

// Exige estar logueado: lee el token y guarda el usuario en req.user
function auth(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  try {
    req.user = jwt.verify(token, jwtSecret);
    next();
  } catch {
    res.status(401).json({ error: 'No autorizado' });
  }
}

module.exports = auth;
