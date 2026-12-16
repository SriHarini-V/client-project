require('dotenv').config();
const app = require('./app');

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
