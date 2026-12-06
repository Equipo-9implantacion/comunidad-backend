const { pool } = require('../config/db');

const buscarPorCredenciales = async (usuario, clave) =>
  (await pool.query(
    `SELECT id_usuario, rol, id_voceria, id_calle FROM usuario
     WHERE usuario = $1 AND clave = md5($2) AND activo`,
    [usuario, clave]
  )).rows[0];

const listar = async () =>
  (await pool.query(
    `SELECT u.id_usuario, u.usuario, u.rol, u.activo,
            u.id_voceria, v.nombre AS voceria,
            u.id_calle, c.nombre AS calle
     FROM usuario u
     LEFT JOIN voceria v ON v.id_voceria = u.id_voceria
     LEFT JOIN calle c ON c.id_calle = u.id_calle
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
  );

const claveCoincide = async (id, clave) =>
  (await pool.query(
    'SELECT 1 FROM usuario WHERE id_usuario = $1 AND clave = md5($2)',
    [id, clave]
  )).rows.length > 0;

const cambiarClave = (id, nueva) =>
  pool.query('UPDATE usuario SET clave = md5($1) WHERE id_usuario = $2', [nueva, id]);

// Devuelve cuántas filas cambió (0 = no era un vocero)
const restablecerClaveVocero = async (id, nueva) =>
  (await pool.query(
    `UPDATE usuario SET clave = md5($1)
     WHERE id_usuario = $2 AND rol = 'vocero'`,
    [nueva, id]
  )).rowCount;

// ----- Usados al aprobar una postulación (reciben el client de la transacción) -----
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
  );

module.exports = {
  buscarPorCredenciales, listar, crear, alternarActivo, cambiarVoceria,
  claveCoincide, cambiarClave, restablecerClaveVocero,
  esVoceroOAdmin, buscarPorHabitante, convertirEnVocero, crearVocero,
};
