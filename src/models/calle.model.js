const { pool } = require('../config/db');

const listar = async calle =>
  (await pool.query(
    `SELECT id_calle, nombre, sector FROM calle
     WHERE ($1::int IS NULL OR id_calle = $1) ORDER BY id_calle`,
    [calle]
  )).rows;

const crear = (nombre, sector) =>
  pool.query('INSERT INTO calle (nombre, sector) VALUES ($1, $2)', [nombre, sector]);

module.exports = { listar, crear };
