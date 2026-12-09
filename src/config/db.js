const { databaseUrl } = require('./env');
const { Pool } = require('pg');

// Si no hay DATABASE_URL, pg usa las variables PGHOST, PGUSER, PGDATABASE, etc.
const pool = new Pool({ connectionString: databaseUrl });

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
