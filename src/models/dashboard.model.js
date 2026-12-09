const { pool } = require('../config/db');

const filas = async (texto, params) => (await pool.query(texto, params)).rows;

const totalViviendas = async calle =>
  (await filas(
    `SELECT COUNT(*)::int AS total FROM vivienda
     WHERE ($1::int IS NULL OR id_calle = $1)`,
    [calle]
  ))[0].total;

const habitantesPorClase = calle =>
  filas(
    `SELECT h.clase, COUNT(*)::int AS total
     FROM v_habitante_clase h JOIN vivienda v ON v.id_vivienda = h.id_vivienda
     WHERE ($1::int IS NULL OR v.id_calle = $1)
     GROUP BY h.clase`,
    [calle]
  );

const necesidadesPorEstado = calle =>
  filas(
    `SELECT n.estado, COUNT(*)::int AS total
     FROM necesidad n JOIN vivienda v ON v.id_vivienda = n.id_vivienda
     WHERE ($1::int IS NULL OR v.id_calle = $1)
     GROUP BY n.estado`,
    [calle]
  );

const serviciosDelMes = calle =>
  filas(
    `SELECT s.tipo, COUNT(*)::int AS total
     FROM registro_servicio s JOIN vivienda v ON v.id_vivienda = s.id_vivienda
     WHERE ($1::int IS NULL OR v.id_calle = $1)
       AND date_trunc('month', s.fecha) = date_trunc('month', CURRENT_DATE)
     GROUP BY s.tipo`,
    [calle]
  );

const ultimasPendientes = calle =>
  filas(
    `SELECT n.descripcion, v.numero, c.nombre AS calle, n.fecha
     FROM necesidad n
     JOIN vivienda v ON v.id_vivienda = n.id_vivienda
     JOIN calle c ON c.id_calle = v.id_calle
     WHERE n.estado = 'pendiente' AND ($1::int IS NULL OR v.id_calle = $1)
     ORDER BY n.fecha DESC, n.id_necesidad DESC LIMIT 5`,
    [calle]
  );

module.exports = {
  totalViviendas, habitantesPorClase, necesidadesPorEstado, serviciosDelMes, ultimasPendientes,
};
