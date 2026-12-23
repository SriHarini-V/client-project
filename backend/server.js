require('dotenv').config();
const app = require('./app');

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing. Copy .env.example to .env and set it.');
  process.exit(1);
}

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`HireHub API running at http://localhost:${PORT}`);
});

process.on('SIGINT', async () => {
  await require('./config/db').end();
  server.close(() => process.exit(0));
});

process.on('SIGTERM', async () => {
  await require('./config/db').end();
  server.close(() => process.exit(0));
});
