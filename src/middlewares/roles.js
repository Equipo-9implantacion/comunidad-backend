function soloAdmin(req, res, next) {
  if (req.user.rol !== 'administrador')
    return res.status(403).json({ error: 'Solo el administrador' });
  next();
}

// Administrador o vocero (el habitante no entra)
function staff(req, res, next) {
  if (req.user.rol === 'habitante')
    return res.status(403).json({ error: 'Sin permiso' });
  next();
}

module.exports = { soloAdmin, staff };
