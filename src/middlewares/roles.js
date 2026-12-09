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
