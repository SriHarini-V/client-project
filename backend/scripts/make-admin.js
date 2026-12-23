// Usage: npm run make-admin -- someone@example.com  (register that account first)
require('dotenv').config();
const pool = require('../config/db');

(async () => {
  const email = String(process.argv[2] || '').trim().toLowerCase();
  const { rowCount } = await pool.query("UPDATE users SET role = 'admin' WHERE email = $1", [email]);
  console.log(rowCount ? `${email} is now an admin. Log in again.` : 'No user found with that email.');
  await pool.end();
})().catch((error) => { console.error(error.message); process.exit(1); });
