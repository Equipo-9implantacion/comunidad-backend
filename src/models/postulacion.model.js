const { pool } = require('../config/db');

const buscarHabitantePorCedula = async cedula =>
  (await pool.query(
    'SELECT id_habitante FROM habitante WHERE cedula = $1',
    [cedula]
  )).rows[0];

const tienePendiente = async id_habitante =>
  (await pool.query(
    `SELECT 1 FROM postulacion WHERE id_habitante = $1 AND estado = 'pendiente'`,
    [id_habitante]
  )).rows.length > 0;

const crear = ({ id_habitante, id_voceria, motivo }) =>
  pool.query(
    'INSERT INTO postulacion (id_habitante, id_voceria, motivo) VALUES ($1, $2, $3)',
    [id_habitante, id_voceria, motivo]
  );

const estadoPorCedula = async cedula =>
  (await pool.query(
    `SELECT p.estado, p.respuesta, p.fecha, vo.nombre AS voceria
     FROM postulacion p
     JOIN habitante h ON h.id_habitante = p.id_habitante
     LEFT JOIN voceria vo ON vo.id_voceria = p.id_voceria
     WHERE h.cedula = $1
     ORDER BY p.fecha DESC, p.id_postulacion DESC
     LIMIT 3`,
    [cedula]
  )).rows;

<<<<<<< HEAD
const listar = async comunidad =>
=======
const listar = async () =>
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
  (await pool.query(
    `SELECT p.id_postulacion, p.estado, p.motivo, p.respuesta, p.fecha,
            h.nombres, h.cedula, c.nombre AS calle, v.numero AS vivienda,
            vo.nombre AS voceria
     FROM postulacion p
     JOIN habitante h ON h.id_habitante = p.id_habitante
     JOIN vivienda v ON v.id_vivienda = h.id_vivienda
     JOIN calle c ON c.id_calle = v.id_calle
     LEFT JOIN voceria vo ON vo.id_voceria = p.id_voceria
<<<<<<< HEAD
     WHERE c.id_comunidad = $1
     ORDER BY (p.estado = 'pendiente') DESC, p.fecha DESC, p.id_postulacion DESC`,
    [comunidad]
  )).rows;

const rechazar = (id, respuesta, comunidad) =>
  pool.query(
    `UPDATE postulacion p SET estado = 'rechazada', respuesta = $1
     FROM habitante h
     JOIN vivienda v ON v.id_vivienda = h.id_vivienda
     JOIN calle c ON c.id_calle = v.id_calle
     WHERE p.id_postulacion = $2 AND p.estado = 'pendiente'
       AND h.id_habitante = p.id_habitante AND c.id_comunidad = $3`,
    [respuesta, id, comunidad]
=======
     ORDER BY (p.estado = 'pendiente') DESC, p.fecha DESC, p.id_postulacion DESC`
  )).rows;

const rechazar = (id, respuesta) =>
  pool.query(
    `UPDATE postulacion SET estado = 'rechazada', respuesta = $1
     WHERE id_postulacion = $2 AND estado = 'pendiente'`,
    [respuesta, id]
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
  );

 
  
<<<<<<< HEAD
const obtenerParaAprobar = async (db, id, comunidad) =>
  (await db.query(
    `SELECT p.estado, p.id_voceria, p.id_habitante, h.cedula, v.id_calle, c.id_comunidad
     FROM postulacion p
     JOIN habitante h ON h.id_habitante = p.id_habitante
     JOIN vivienda v ON v.id_vivienda = h.id_vivienda
     JOIN calle c ON c.id_calle = v.id_calle
     WHERE p.id_postulacion = $1 AND c.id_comunidad = $2
     FOR UPDATE OF p`,
    [id, comunidad]
=======
const obtenerParaAprobar = async (db, id) =>
  (await db.query(
    `SELECT p.estado, p.id_voceria, p.id_habitante, h.cedula, v.id_calle
     FROM postulacion p
     JOIN habitante h ON h.id_habitante = p.id_habitante
     JOIN vivienda v ON v.id_vivienda = h.id_vivienda
     WHERE p.id_postulacion = $1
     FOR UPDATE OF p`,
    [id]
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
  )).rows[0];

const marcarAprobada = (db, id) =>
  db.query(
    `UPDATE postulacion SET estado = 'aprobada' WHERE id_postulacion = $1`,
    [id]
  );

module.exports = {
  buscarHabitantePorCedula, tienePendiente, crear, estadoPorCedula, listar,
  rechazar, obtenerParaAprobar, marcarAprobada,
};
