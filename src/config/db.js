<<<<<<< HEAD
const { databaseUrl } = require('./env');
const { Pool } = require('pg');

// Si no hay DATABASE_URL, pg usa las variables PGHOST, PGUSER, PGDATABASE, etc.
const pool = new Pool({ connectionString: databaseUrl });
=======
require('./env'); 
const { Pool } = require('pg');

const pool = new Pool();
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be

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
