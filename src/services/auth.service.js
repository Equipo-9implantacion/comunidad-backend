const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');
const usuarios = require('../models/usuario.model');
const AppError = require('../utils/AppError');

async function login(usuario, clave) {
  const u = await usuarios.buscarPorCredenciales(usuario, clave);
  if (!u) throw new AppError(401, 'Usuario o clave incorrectos');
  const token = jwt.sign(u, jwtSecret, { expiresIn: '8h' });
<<<<<<< HEAD
  return { token, rol: u.rol, id_comunidad: u.id_comunidad, id_region: u.id_region };
=======
  return { token, rol: u.rol };
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
}

module.exports = { login };
