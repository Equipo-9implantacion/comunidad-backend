const { pool } = require('../config/db');

const listarRegiones = async () =>
  (await pool.query('SELECT id_region, nombre FROM region ORDER BY id_region')).rows;

// Comunidades dentro del alcance (region = null → todo el país)
const listarComunidades = async region =>
  (await pool.query(
    `SELECT vc.id_comunidad, vc.comunidad AS nombre, vc.activa,
            vc.parroquia, vc.municipio, vc.estado,
            (SELECT COUNT(*)::int FROM vivienda vi
               JOIN calle ca ON ca.id_calle = vi.id_calle
              WHERE ca.id_comunidad = vc.id_comunidad) AS viviendas,
            (SELECT COUNT(*)::int FROM habitante h
               JOIN vivienda vi ON vi.id_vivienda = h.id_vivienda
               JOIN calle ca ON ca.id_calle = vi.id_calle
              WHERE ca.id_comunidad = vc.id_comunidad) AS habitantes
     FROM v_comunidad vc
     JOIN estado e ON e.id_estado = vc.id_estado
     WHERE ($1::int IS NULL OR e.id_region = $1)
     ORDER BY vc.estado, vc.municipio, vc.comunidad`,
    [region]
  )).rows;

const listarRegionales = async () =>
  (await pool.query(
    `SELECT u.id_usuario, u.usuario, u.activo, u.id_region, r.nombre AS region
     FROM usuario u JOIN region r ON r.id_region = u.id_region
     WHERE u.rol = 'admin_regional'
     ORDER BY r.id_region, u.id_usuario`
  )).rows;

const crearRegional = ({ usuario, clave, id_region }) =>
  pool.query(
    `INSERT INTO usuario (id_region, usuario, clave, rol)
     VALUES ($1, $2, md5($3), 'admin_regional')`,
    [id_region, usuario, clave]
  );

const alternarActivoRegional = async id =>
  (await pool.query(
    `UPDATE usuario SET activo = NOT activo
     WHERE id_usuario = $1 AND rol = 'admin_regional'`,
    [id]
  )).rowCount;

const regionExiste = async id =>
  (await pool.query('SELECT 1 FROM region WHERE id_region = $1', [id])).rows.length > 0;

module.exports = {
  listarRegiones, listarComunidades, listarRegionales,
  crearRegional, alternarActivoRegional, regionExiste,
};
