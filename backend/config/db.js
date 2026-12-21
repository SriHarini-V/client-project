const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'hirehub_db',
  max: 10
});

// Without this handler, a dropped idle connection (e.g. a database restart) crashes the API.
pool.on('error', (error) => console.error('PostgreSQL pool error:', error));

module.exports = pool;
