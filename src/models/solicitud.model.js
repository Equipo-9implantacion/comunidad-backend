const { pool } = require('../config/db');

const parroquiaExiste = async id =>
  (await pool.query('SELECT 1 FROM parroquia WHERE id_parroquia = $1', [id])).rows.length > 0;

const comunidadExiste = async (id_parroquia, nombre) =>
  (await pool.query(
    'SELECT 1 FROM comunidad WHERE id_parroquia = $1 AND lower(nombre) = lower($2)',
    [id_parroquia, nombre]
  )).rows.length > 0;

const tienePendiente = async cedula =>
  (await pool.query(
    `SELECT 1 FROM solicitud_comunidad WHERE cedula = $1 AND estado = 'pendiente'`,
    [cedula]
  )).rows.length > 0;

const crear = ({ id_parroquia, nombre, solicitante, cedula, contacto, motivo }) =>
  pool.query(
    `INSERT INTO solicitud_comunidad
       (id_parroquia, nombre, solicitante, cedula, contacto, motivo)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [id_parroquia, nombre, solicitante, cedula, contacto || null, motivo || null]
  );

// Consulta pública: el solicitante ve cómo va su solicitud con su cédula
const estadoPorCedula = async cedula =>
  (await pool.query(
    `SELECT s.nombre, s.estado, s.respuesta, s.fecha,
            e.nombre AS estado_geo, m.nombre AS municipio, p.nombre AS parroquia
     FROM solicitud_comunidad s
     JOIN parroquia p ON p.id_parroquia = s.id_parroquia
     JOIN municipio m ON m.id_municipio = p.id_municipio
     JOIN estado e ON e.id_estado = m.id_estado
     WHERE s.cedula = $1
     ORDER BY s.fecha DESC, s.id_solicitud DESC
     LIMIT 3`,
    [cedula]
  )).rows;

// region = null → todas (superadmin)
const listar = async region =>
  (await pool.query(
    `SELECT s.id_solicitud, s.nombre, s.solicitante, s.cedula, s.contacto, s.motivo,
            s.estado, s.respuesta, s.fecha,
            e.nombre AS estado_geo, m.nombre AS municipio, p.nombre AS parroquia,
            r.nombre AS region
     FROM solicitud_comunidad s
     JOIN parroquia p ON p.id_parroquia = s.id_parroquia
     JOIN municipio m ON m.id_municipio = p.id_municipio
     JOIN estado e ON e.id_estado = m.id_estado
     LEFT JOIN region r ON r.id_region = e.id_region
     WHERE ($1::int IS NULL OR e.id_region = $1)
     ORDER BY (s.estado = 'pendiente') DESC, s.fecha DESC, s.id_solicitud DESC`,
    [region]
  )).rows;

const obtenerParaAprobar = async (db, id, region) =>
  (await db.query(
    `SELECT s.id_solicitud, s.estado, s.id_parroquia, s.nombre, s.cedula
     FROM solicitud_comunidad s
     JOIN parroquia p ON p.id_parroquia = s.id_parroquia
     JOIN municipio m ON m.id_municipio = p.id_municipio
     JOIN estado e ON e.id_estado = m.id_estado
     WHERE s.id_solicitud = $1 AND ($2::int IS NULL OR e.id_region = $2)
     FOR UPDATE OF s`,
    [id, region]
  )).rows[0];

const crearComunidad = async (db, { id_parroquia, nombre }) =>
  (await db.query(
    'INSERT INTO comunidad (id_parroquia, nombre) VALUES ($1, $2) RETURNING id_comunidad',
    [id_parroquia, nombre]
  )).rows[0].id_comunidad;

const crearAdminComunidad = (db, { id_comunidad, usuario, clave }) =>
  db.query(
    `INSERT INTO usuario (id_comunidad, usuario, clave, rol)
     VALUES ($1, $2, md5($3), 'administrador')`,
    [id_comunidad, usuario, clave]
  );

const marcarAprobada = (db, id, id_comunidad) =>
  db.query(
    `UPDATE solicitud_comunidad SET estado = 'aprobada', id_comunidad = $2
     WHERE id_solicitud = $1`,
    [id, id_comunidad]
  );

const rechazar = (id, respuesta, region) =>
  pool.query(
    `UPDATE solicitud_comunidad s SET estado = 'rechazada', respuesta = $1
     FROM parroquia p
     JOIN municipio m ON m.id_municipio = p.id_municipio
     JOIN estado e ON e.id_estado = m.id_estado
     WHERE s.id_solicitud = $2 AND s.estado = 'pendiente'
       AND p.id_parroquia = s.id_parroquia
       AND ($3::int IS NULL OR e.id_region = $3)`,
    [respuesta, id, region]
  );

module.exports = {
  parroquiaExiste, comunidadExiste, tienePendiente, crear, estadoPorCedula, listar,
  obtenerParaAprobar, crearComunidad, crearAdminComunidad, marcarAprobada, rechazar,
};
