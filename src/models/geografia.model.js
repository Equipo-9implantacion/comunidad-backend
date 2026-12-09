const { pool } = require('../config/db');

const estados = async () =>
  (await pool.query('SELECT id_estado, nombre FROM estado ORDER BY nombre')).rows;

const municipios = async estado =>
  (await pool.query(
    'SELECT id_municipio, nombre FROM municipio WHERE id_estado = $1 ORDER BY nombre',
    [estado]
  )).rows;

const parroquias = async municipio =>
  (await pool.query(
    'SELECT id_parroquia, nombre FROM parroquia WHERE id_municipio = $1 ORDER BY nombre',
    [municipio]
  )).rows;

const comunidades = async parroquia =>
  (await pool.query(
    `SELECT id_comunidad, comunidad AS nombre, parroquia, municipio, estado
     FROM v_comunidad
     WHERE activa AND id_parroquia = $1
     ORDER BY comunidad`,
    [parroquia]
  )).rows;

const comunidadPorId = async id =>
  (await pool.query(
    `SELECT id_comunidad, comunidad AS nombre, parroquia, municipio, estado
     FROM v_comunidad WHERE activa AND id_comunidad = $1`,
    [id]
  )).rows[0];

module.exports = { estados, municipios, parroquias, comunidades, comunidadPorId };
