const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

async function register(req, res) {
  try {
    const { name, email, password, role } = req.body || {};
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Name, email, password and role are required.' });
    }
    if (!['employer', 'job_seeker'].includes(role)) {
      return res.status(400).json({ message: 'Role must be employer or job_seeker.' });
    }
    if (String(name).length > 100 || String(email).length > 150) {
      return res.status(400).json({ message: 'Name or email is too long.' });
    }
    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const { rows: existing } = await pool.query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
    if (existing.length) return res.status(409).json({ message: 'Email already registered.' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const { rows: created } = await pool.query(
      'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id',
      [String(name).trim(), normalizedEmail, hashedPassword, role]
    );

    return res.status(201).json({
      message: 'Registration successful.',
      user: { id: created[0].id, name: String(name).trim(), email: normalizedEmail, role }
    });
  } catch (error) {
    // 23505 = unique_violation (two registrations with the same email at once)
    if (error.code === '23505') return res.status(409).json({ message: 'Email already registered.' });
    console.error('Register error:', error);
    return res.status(500).json({ message: 'Registration failed.' });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body || {};
    if (!email || typeof password !== 'string' || !password) return res.status(400).json({ message: 'Email and password are required.' });

    const normalizedEmail = String(email).trim().toLowerCase();
    const { rows: users } = await pool.query('SELECT id, name, email, password, role FROM users WHERE email = $1', [normalizedEmail]);
    if (!users.length) return res.status(401).json({ message: 'Invalid email or password.' });

    const user = users[0];
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: 'Invalid email or password.' });

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    return res.json({
      message: 'Login successful.',
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Login failed.' });
  }
}

module.exports = { register, login };
