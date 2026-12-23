require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const jobRoutes = require('./routes/jobRoutes');
const applicationRoutes = require('./routes/applicationRoutes');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (_req, res) => {
  res.json({ message: 'Welcome to HireHub API!' });
});

app.get('/api/health', async (_req, res) => {
  try {
    const pool = require('./config/db');
    const { rows } = await pool.query('SELECT NOW() AS "currentTime"');
    return res.json({ status: 'OK', database: 'PostgreSQL Connected', time: rows[0].currentTime });
  } catch (error) {
    console.error('Health check error:', error);
    return res.status(500).json({ status: 'Error', message: 'Database connection failed.' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);

app.use((err, _req, res, _next) => {
  if (err instanceof require('multer').MulterError) {
    return res.status(400).json({ message: err.message });
  }
  if (err.message && err.message.startsWith('Only PDF')) {
    return res.status(400).json({ message: err.message });
  }
  console.error('Unhandled error:', err);
  return res.status(500).json({ message: 'Internal server error.' });
});

module.exports = app;
