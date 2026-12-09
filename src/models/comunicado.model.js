const { pool } = require('../config/db');

<<<<<<< HEAD
// Públicos: siempre de UNA comunidad
const listarPublicos = async (comunidad, voceria) =>
=======
const listarPublicos = async voceria =>
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
  (await pool.query(
    `SELECT c.id_comunicado, c.titulo, c.contenido, c.fecha_actividad,
            c.urgente, v.nombre AS voceria, v.icono
     FROM comunicado c JOIN voceria v ON v.id_voceria = c.id_voceria
<<<<<<< HEAD
     WHERE c.id_comunidad = $1 AND ($2::int IS NULL OR c.id_voceria = $2)
     ORDER BY c.urgente DESC, c.fecha DESC`,
    [comunidad, voceria || null]
  )).rows;

const avisosVigentes = async comunidad =>
=======
     WHERE ($1::int IS NULL OR c.id_voceria = $1)
     ORDER BY c.urgente DESC, c.fecha DESC`,
    [voceria || null]
  )).rows;

const avisosVigentes = async () =>
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
  (await pool.query(
    `SELECT c.id_comunicado, c.titulo, c.contenido, c.fecha_actividad,
            v.nombre AS voceria
     FROM comunicado c JOIN voceria v ON v.id_voceria = c.id_voceria
<<<<<<< HEAD
     WHERE c.id_comunidad = $1 AND c.urgente
       AND (c.fecha_actividad IS NULL OR c.fecha_actividad >= CURRENT_DATE)
     ORDER BY c.fecha_actividad NULLS LAST, c.fecha DESC
     LIMIT 5`,
    [comunidad]
  )).rows;

const listarPanel = async (comunidad, voceria) =>
=======
     WHERE c.urgente
       AND (c.fecha_actividad IS NULL OR c.fecha_actividad >= CURRENT_DATE)
     ORDER BY c.fecha_actividad NULLS LAST, c.fecha DESC
     LIMIT 5`
  )).rows;

const listarPanel = async voceria =>
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
  (await pool.query(
    `SELECT c.id_comunicado, c.titulo, c.contenido, c.fecha_actividad,
            c.urgente, v.nombre AS voceria
     FROM comunicado c JOIN voceria v ON v.id_voceria = c.id_voceria
<<<<<<< HEAD
     WHERE c.id_comunidad = $1 AND ($2::int IS NULL OR c.id_voceria = $2)
     ORDER BY c.fecha DESC`,
    [comunidad, voceria]
  )).rows;

const crear = ({ id_comunidad, id_usuario, id_voceria, titulo, contenido, fecha_actividad, urgente }) =>
  pool.query(
    `INSERT INTO comunicado
       (id_comunidad, id_usuario, id_voceria, titulo, contenido, fecha_actividad, urgente)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [id_comunidad, id_usuario, id_voceria, titulo, contenido, fecha_actividad || null, urgente]
  );

const borrar = (id, comunidad, voceria) =>
  pool.query(
    `DELETE FROM comunicado
     WHERE id_comunicado = $1 AND id_comunidad = $2
       AND ($3::int IS NULL OR id_voceria = $3)`,
    [id, comunidad, voceria]
  );

const contar = async (comunidad, voceria) =>
  (await pool.query(
    `SELECT COUNT(*)::int AS total FROM comunicado
     WHERE id_comunidad = $1 AND ($2::int IS NULL OR id_voceria = $2)`,
    [comunidad, voceria]
=======
     WHERE ($1::int IS NULL OR c.id_voceria = $1)
     ORDER BY c.fecha DESC`,
    [voceria]
  )).rows;

const crear = ({ id_usuario, id_voceria, titulo, contenido, fecha_actividad, urgente }) =>
  pool.query(
    `INSERT INTO comunicado (id_usuario, id_voceria, titulo, contenido, fecha_actividad, urgente)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [id_usuario, id_voceria, titulo, contenido, fecha_actividad, urgente]
  );

const borrar = (id, voceria) =>
  pool.query(
    `DELETE FROM comunicado
     WHERE id_comunicado = $1 AND ($2::int IS NULL OR id_voceria = $2)`,
    [id, voceria]
  );

const contar = async voceria =>
  (await pool.query(
    `SELECT COUNT(*)::int AS total FROM comunicado
     WHERE ($1::int IS NULL OR id_voceria = $1)`,
    [voceria]
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
  )).rows[0].total;

module.exports = { listarPublicos, avisosVigentes, listarPanel, crear, borrar, contar };
