const { pool } = require('../config/db');

const listarServicios = async vivienda =>
  (await pool.query(
    `SELECT s.id_registro, s.tipo, s.fecha, u.usuario AS entregado_por
     FROM registro_servicio s JOIN usuario u ON u.id_usuario = s.id_usuario
     WHERE s.id_vivienda = $1
     ORDER BY s.fecha DESC, s.id_registro DESC`,
    [vivienda]
  )).rows;

const crearServicio = ({ id_vivienda, id_usuario, tipo }) =>
  pool.query(
    `INSERT INTO registro_servicio (id_vivienda, id_usuario, tipo)
     VALUES ($1, $2, $3)`,
    [id_vivienda, id_usuario, tipo]
  );

const listarNecesidades = async vivienda =>
  (await pool.query(
    `SELECT n.id_necesidad, n.descripcion, n.estado, n.fecha,
            v.nombre AS voceria
     FROM necesidad n LEFT JOIN voceria v ON v.id_voceria = n.id_voceria
     WHERE n.id_vivienda = $1
     ORDER BY n.estado DESC, n.fecha DESC, n.id_necesidad DESC`,
    [vivienda]
  )).rows;

const crearNecesidad = ({ id_vivienda, id_usuario, id_voceria, descripcion }) =>
  pool.query(
    `INSERT INTO necesidad (id_vivienda, id_usuario, id_voceria, descripcion)
     VALUES ($1, $2, $3, $4)`,
    [id_vivienda, id_usuario, id_voceria, descripcion]
  );


<<<<<<< HEAD
const alternarEstadoNecesidad = (id, comunidad, calleAlcance) =>
  pool.query(
    `UPDATE necesidad n
     SET estado = CASE WHEN n.estado = 'pendiente' THEN 'atendida' ELSE 'pendiente' END
     FROM vivienda v JOIN calle c ON c.id_calle = v.id_calle
     WHERE n.id_necesidad = $1 AND v.id_vivienda = n.id_vivienda
       AND c.id_comunidad = $2 AND ($3::int IS NULL OR v.id_calle = $3)`,
    [id, comunidad, calleAlcance]
=======
const alternarEstadoNecesidad = (id, calleAlcance) =>
  pool.query(
    `UPDATE necesidad n
     SET estado = CASE WHEN n.estado = 'pendiente' THEN 'atendida' ELSE 'pendiente' END
     FROM vivienda v
     WHERE n.id_necesidad = $1 AND v.id_vivienda = n.id_vivienda
       AND ($2::int IS NULL OR v.id_calle = $2)`,
    [id, calleAlcance]
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
  );

module.exports = {
  listarServicios, crearServicio, listarNecesidades, crearNecesidad, alternarEstadoNecesidad,
};
