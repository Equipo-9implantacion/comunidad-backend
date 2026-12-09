const { pool, transaccion } = require('../config/db');

<<<<<<< HEAD
const listarViviendas = async (comunidad, calleAlcance, calleElegida) =>
=======
const listarViviendas = async (calleAlcance, calleElegida) =>
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
  (await pool.query(
    `SELECT v.id_vivienda, v.numero, v.tipo, c.nombre AS calle,
            COUNT(h.id_habitante)::int AS habitantes
     FROM vivienda v
     JOIN calle c ON c.id_calle = v.id_calle
     LEFT JOIN habitante h ON h.id_vivienda = v.id_vivienda
<<<<<<< HEAD
     WHERE c.id_comunidad = $1
       AND ($2::int IS NULL OR v.id_calle = $2)
       AND ($3::int IS NULL OR v.id_calle = $3)
     GROUP BY v.id_vivienda, c.nombre
     ORDER BY c.nombre, v.numero`,
    [comunidad, calleAlcance, calleElegida || null]
=======
     WHERE ($1::int IS NULL OR v.id_calle = $1)
       AND ($2::int IS NULL OR v.id_calle = $2)
     GROUP BY v.id_vivienda, c.nombre
     ORDER BY c.nombre, v.numero`,
    [calleAlcance, calleElegida || null]
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
  )).rows;

const crearVivienda = ({ id_calle, numero, tipo, id_usuario }) =>
  transaccion(async db => {
    const v = await db.query(
      `INSERT INTO vivienda (id_calle, numero, tipo)
       VALUES ($1, $2, $3) RETURNING id_vivienda`,
      [id_calle, numero, tipo]
    );
    await db.query(
      'INSERT INTO censo (id_vivienda, id_usuario) VALUES ($1, $2)',
      [v.rows[0].id_vivienda, id_usuario]
    );
  });

<<<<<<< HEAD
const viviendaPermitida = async (id, comunidad, calleAlcance) =>
  (await pool.query(
    `SELECT 1 FROM vivienda v
     JOIN calle c ON c.id_calle = v.id_calle
     WHERE v.id_vivienda = $1 AND c.id_comunidad = $2
       AND ($3::int IS NULL OR v.id_calle = $3)`,
    [id, comunidad, calleAlcance]
  )).rows.length > 0;

const listarHabitantes = async (vivienda, comunidad, calleAlcance) =>
=======
const viviendaPermitida = async (id, calleAlcance) =>
  (await pool.query(
    `SELECT 1 FROM vivienda
     WHERE id_vivienda = $1 AND ($2::int IS NULL OR id_calle = $2)`,
    [id, calleAlcance]
  )).rows.length > 0;

const listarHabitantes = async (vivienda, calleAlcance) =>
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
  (await pool.query(
    `SELECT h.id_habitante, h.cedula, h.nombres, h.fecha_nacimiento, h.clase
     FROM v_habitante_clase h
     JOIN vivienda v ON v.id_vivienda = h.id_vivienda
<<<<<<< HEAD
     JOIN calle c ON c.id_calle = v.id_calle
     WHERE h.id_vivienda = $1 AND c.id_comunidad = $2
       AND ($3::int IS NULL OR v.id_calle = $3)
     ORDER BY h.nombres`,
    [vivienda, comunidad, calleAlcance]
=======
     WHERE h.id_vivienda = $1 AND ($2::int IS NULL OR v.id_calle = $2)
     ORDER BY h.nombres`,
    [vivienda, calleAlcance]
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
  )).rows;

const crearHabitante = ({ id_vivienda, cedula, nombres, fecha_nacimiento }) =>
  pool.query(
    `INSERT INTO habitante (id_vivienda, cedula, nombres, fecha_nacimiento)
     VALUES ($1, $2, $3, $4)`,
    [id_vivienda, cedula, nombres, fecha_nacimiento]
  );

module.exports = {
  listarViviendas, crearVivienda, viviendaPermitida, listarHabitantes, crearHabitante,
};
