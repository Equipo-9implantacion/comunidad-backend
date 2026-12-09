const { pool } = require('../config/db');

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
