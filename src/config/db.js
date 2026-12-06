require('./env'); // asegura que el .env ya esté cargado
const { Pool } = require('pg');

// Toma PGUSER, PGPASSWORD, PGHOST, PGPORT y PGDATABASE del .env
const pool = new Pool();

// Ejecuta varias consultas como una sola operación (todo o nada)
async function transaccion(trabajo) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const resultado = await trabajo(client);
    await client.query('COMMIT');
    return resultado;
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

module.exports = { pool, transaccion };
