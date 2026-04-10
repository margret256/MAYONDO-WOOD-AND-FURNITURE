const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config();
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL missing');
}
const pool = new Pool({ connectionString, ssl: { rejectUnauthorized: false } });

(async () => {
  try {
    const ids = ['INV-001', 'INV-002', 'INV-003'];
    const res = await pool.query('DELETE FROM inventory WHERE id = ANY($1)', [ids]);
    console.log('Deleted rows:', res.rowCount);
  } catch (err) {
    console.error(err);
    process.exit(1);
  } finally {
    await pool.end();
  }
})();
