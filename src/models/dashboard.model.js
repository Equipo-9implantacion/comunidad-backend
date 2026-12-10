const { pool } = require('../config/db');

const filas = async (texto, params) => (await pool.query(texto, params)).rows;

const totalViviendas = async (comunidad, calle) =>
  (await filas(
    `SELECT COUNT(*)::int AS total
     FROM vivienda v JOIN calle c ON c.id_calle = v.id_calle
     WHERE c.id_comunidad = $1 AND ($2::int IS NULL OR v.id_calle = $2)`,
    [comunidad, calle]
  ))[0].total;

const habitantesPorClase = (comunidad, calle) =>
  filas(
    `SELECT h.clase, COUNT(*)::int AS total
     FROM v_habitante_clase h
     JOIN vivienda v ON v.id_vivienda = h.id_vivienda
     JOIN calle c ON c.id_calle = v.id_calle
     WHERE c.id_comunidad = $1 AND ($2::int IS NULL OR v.id_calle = $2)
     GROUP BY h.clase`,
    [comunidad, calle]
  );

const necesidadesPorEstado = (comunidad, calle) =>
  filas(
    `SELECT n.estado, COUNT(*)::int AS total
     FROM necesidad n
     JOIN vivienda v ON v.id_vivienda = n.id_vivienda
     JOIN calle c ON c.id_calle = v.id_calle
     WHERE c.id_comunidad = $1 AND ($2::int IS NULL OR v.id_calle = $2)
     GROUP BY n.estado`,
    [comunidad, calle]
  );

const serviciosDelMes = (comunidad, calle) =>
  filas(
    `SELECT s.tipo, COUNT(*)::int AS total
     FROM registro_servicio s
     JOIN vivienda v ON v.id_vivienda = s.id_vivienda
     JOIN calle c ON c.id_calle = v.id_calle
     WHERE c.id_comunidad = $1 AND ($2::int IS NULL OR v.id_calle = $2)
       AND date_trunc('month', s.fecha) = date_trunc('month', CURRENT_DATE)
     GROUP BY s.tipo`,
    [comunidad, calle]
  );

const ultimasPendientes = (comunidad, calle) =>
  filas(
    `SELECT n.descripcion, v.numero, c.nombre AS calle, n.fecha
     FROM necesidad n
     JOIN vivienda v ON v.id_vivienda = n.id_vivienda
     JOIN calle c ON c.id_calle = v.id_calle
     WHERE n.estado = 'pendiente' AND c.id_comunidad = $1
       AND ($2::int IS NULL OR v.id_calle = $2)
     ORDER BY n.fecha DESC, n.id_necesidad DESC LIMIT 5`,
    [comunidad, calle]
  );

module.exports = {
  totalViviendas, habitantesPorClase, necesidadesPorEstado, serviciosDelMes, ultimasPendientes,
};
