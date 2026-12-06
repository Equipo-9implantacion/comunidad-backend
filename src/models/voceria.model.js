const { pool } = require('../config/db');

const listarActivas = async () =>
  (await pool.query(
    'SELECT id_voceria, nombre, icono FROM voceria WHERE activa ORDER BY id_voceria'
  )).rows;

module.exports = { listarActivas };
