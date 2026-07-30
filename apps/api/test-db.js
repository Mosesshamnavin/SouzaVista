// Quick connection test script
const { Pool } = require('pg');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const url = process.env.DATABASE_URL;
console.log('Connecting to:', url.replace(/:[^@]+@/, ':***@'));

const pool = new Pool({
  connectionString: url,
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 10000,
});

pool.query('SELECT version()')
  .then(res => {
    console.log('✅ Connected!', res.rows[0].version);
    pool.end();
  })
  .catch(err => {
    console.error('❌ Connection failed:', err.message);
    pool.end();
    process.exit(1);
  });
