<<<<<<< HEAD
const permitir = (...roles) => (req, res, next) =>
  roles.includes(req.user.rol) ? next() : res.status(403).json({ error: 'Sin permiso' });

module.exports = {
  // Administrador de UNA comunidad
  soloAdmin: permitir('administrador'),
  // Administrador o vocero de una comunidad (trabajo del día a día)
  staff: permitir('administrador', 'vocero'),
  // Administrador de una región (o el superadmin, que ve todas)
  regional: permitir('admin_regional', 'superadmin'),
  soloSuper: permitir('superadmin'),
};
=======
function soloAdmin(req, res, next) {
  if (req.user.rol !== 'administrador')
    return res.status(403).json({ error: 'Solo el administrador' });
  next();
}

function staff(req, res, next) {
  if (req.user.rol === 'habitante')
    return res.status(403).json({ error: 'Sin permiso' });
  next();
}

module.exports = { soloAdmin, staff };
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
