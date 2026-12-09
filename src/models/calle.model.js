const { pool } = require('../config/db');

<<<<<<< HEAD
const listar = async (comunidad, calle) =>
  (await pool.query(
    `SELECT id_calle, nombre, sector FROM calle
     WHERE id_comunidad = $1 AND ($2::int IS NULL OR id_calle = $2)
     ORDER BY id_calle`,
    [comunidad, calle]
  )).rows;

const crear = (comunidad, nombre, sector) =>
  pool.query(
    'INSERT INTO calle (id_comunidad, nombre, sector) VALUES ($1, $2, $3)',
    [comunidad, nombre, sector]
  );

const perteneceAComunidad = async (id_calle, comunidad) =>
  (await pool.query(
    'SELECT 1 FROM calle WHERE id_calle = $1 AND id_comunidad = $2',
    [id_calle, comunidad]
  )).rows.length > 0;

module.exports = { listar, crear, perteneceAComunidad };
=======
const listar = async calle =>
  (await pool.query(
    `SELECT id_calle, nombre, sector FROM calle
     WHERE ($1::int IS NULL OR id_calle = $1) ORDER BY id_calle`,
    [calle]
  )).rows;

const crear = (nombre, sector) =>
  pool.query('INSERT INTO calle (nombre, sector) VALUES ($1, $2)', [nombre, sector]);

module.exports = { listar, crear };
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
