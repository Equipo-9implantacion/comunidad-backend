const { pool } = require('../config/db');

const buscarPorCredenciales = async (usuario, clave) =>
  (await pool.query(
<<<<<<< HEAD
    `SELECT id_usuario, rol, id_voceria, id_calle, id_comunidad, id_region FROM usuario
=======
    `SELECT id_usuario, rol, id_voceria, id_calle FROM usuario
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
     WHERE usuario = $1 AND clave = md5($2) AND activo`,
    [usuario, clave]
  )).rows[0];

<<<<<<< HEAD
const listar = async comunidad =>
=======
const listar = async () =>
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
  (await pool.query(
    `SELECT u.id_usuario, u.usuario, u.rol, u.activo,
            u.id_voceria, v.nombre AS voceria,
            u.id_calle, c.nombre AS calle
     FROM usuario u
     LEFT JOIN voceria v ON v.id_voceria = u.id_voceria
     LEFT JOIN calle c ON c.id_calle = u.id_calle
<<<<<<< HEAD
     WHERE u.id_comunidad = $1
     ORDER BY u.id_usuario`,
    [comunidad]
  )).rows;

const crear = ({ id_comunidad, usuario, clave, rol, id_voceria, id_calle }) =>
  pool.query(
    `INSERT INTO usuario (id_comunidad, usuario, clave, rol, id_voceria, id_calle)
     VALUES ($1, $2, md5($3), $4, $5, $6)`,
    [id_comunidad, usuario, clave, rol, id_voceria, id_calle]
  );

const alternarActivo = (id, comunidad) =>
  pool.query(
    'UPDATE usuario SET activo = NOT activo WHERE id_usuario = $1 AND id_comunidad = $2',
    [id, comunidad]
  );

const cambiarVoceria = (id, id_voceria, comunidad) =>
  pool.query(
    `UPDATE usuario SET id_voceria = $1
     WHERE id_usuario = $2 AND rol = 'vocero' AND id_comunidad = $3`,
    [id_voceria, id, comunidad]
=======
     ORDER BY u.id_usuario`
  )).rows;

const crear = ({ usuario, clave, rol, id_voceria, id_calle }) =>
  pool.query(
    `INSERT INTO usuario (usuario, clave, rol, id_voceria, id_calle)
     VALUES ($1, md5($2), $3, $4, $5)`,
    [usuario, clave, rol, id_voceria, id_calle]
  );

const alternarActivo = id =>
  pool.query('UPDATE usuario SET activo = NOT activo WHERE id_usuario = $1', [id]);

const cambiarVoceria = (id, id_voceria) =>
  pool.query(
    `UPDATE usuario SET id_voceria = $1
     WHERE id_usuario = $2 AND rol = 'vocero'`,
    [id_voceria, id]
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
  );

const claveCoincide = async (id, clave) =>
  (await pool.query(
    'SELECT 1 FROM usuario WHERE id_usuario = $1 AND clave = md5($2)',
    [id, clave]
  )).rows.length > 0;

const cambiarClave = (id, nueva) =>
  pool.query('UPDATE usuario SET clave = md5($1) WHERE id_usuario = $2', [nueva, id]);

<<<<<<< HEAD
const restablecerClaveVocero = async (id, nueva, comunidad) =>
  (await pool.query(
    `UPDATE usuario SET clave = md5($1)
     WHERE id_usuario = $2 AND rol = 'vocero' AND id_comunidad = $3`,
    [nueva, id, comunidad]
=======
const restablecerClaveVocero = async (id, nueva) =>
  (await pool.query(
    `UPDATE usuario SET clave = md5($1)
     WHERE id_usuario = $2 AND rol = 'vocero'`,
    [nueva, id]
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
  )).rowCount;


const esVoceroOAdmin = async id_habitante =>
  (await pool.query(
    `SELECT 1 FROM usuario
     WHERE id_habitante = $1 AND rol IN ('vocero', 'administrador')`,
    [id_habitante]
  )).rows.length > 0;

const buscarPorHabitante = async (db, id_habitante) =>
  (await db.query(
    'SELECT id_usuario, usuario, rol FROM usuario WHERE id_habitante = $1',
    [id_habitante]
  )).rows[0];

<<<<<<< HEAD
const convertirEnVocero = (db, { id_usuario, id_comunidad, id_voceria, id_calle, clave }) =>
  db.query(
    `UPDATE usuario
     SET rol = 'vocero', id_comunidad = $1, id_voceria = $2, id_calle = $3,
         clave = md5($4), activo = TRUE
     WHERE id_usuario = $5`,
    [id_comunidad, id_voceria, id_calle, clave, id_usuario]
  );

const crearVocero = (db, { id_comunidad, id_habitante, id_calle, id_voceria, usuario, clave }) =>
  db.query(
    `INSERT INTO usuario (id_comunidad, id_habitante, id_calle, id_voceria, usuario, clave, rol)
     VALUES ($1, $2, $3, $4, $5, md5($6), 'vocero')`,
    [id_comunidad, id_habitante, id_calle, id_voceria, usuario, clave]
=======
const convertirEnVocero = (db, { id_usuario, id_voceria, id_calle, clave }) =>
  db.query(
    `UPDATE usuario
     SET rol = 'vocero', id_voceria = $1, id_calle = $2,
         clave = md5($3), activo = TRUE
     WHERE id_usuario = $4`,
    [id_voceria, id_calle, clave, id_usuario]
  );

const crearVocero = (db, { id_habitante, id_calle, id_voceria, usuario, clave }) =>
  db.query(
    `INSERT INTO usuario (id_habitante, id_calle, id_voceria, usuario, clave, rol)
     VALUES ($1, $2, $3, $4, md5($5), 'vocero')`,
    [id_habitante, id_calle, id_voceria, usuario, clave]
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
  );

module.exports = {
  buscarPorCredenciales, listar, crear, alternarActivo, cambiarVoceria,
  claveCoincide, cambiarClave, restablecerClaveVocero,
  esVoceroOAdmin, buscarPorHabitante, convertirEnVocero, crearVocero,
};
