const pool = require('../config/db');

async function createJob(req, res) {
  try {
    const { title, company, location, job_type, salary, description } = req.body;
    if (!title || !company || !description) {
      return res.status(400).json({ message: 'Title, company and description are required.' });
    }

    const [result] = await pool.query(
      `INSERT INTO jobs (employer_id, title, company, location, job_type, salary, description)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, title, company, location || null, job_type || null, salary || null, description]
    );

    const [rows] = await pool.query('SELECT * FROM jobs WHERE id = ?', [result.insertId]);
    return res.status(201).json({ message: 'Job created successfully.', job: rows[0] });
  } catch (error) {
    console.error('Create job error:', error);
    return res.status(500).json({ message: 'Failed to create job.' });
  }
}

async function getJobs(req, res) {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
    const offset = (page - 1) * limit;
    const search = String(req.query.search || '').trim();
    const like = `%${search}%`;

    const [jobs] = await pool.query(
      `SELECT j.id, j.employer_id, j.title, j.company, j.location, j.job_type,
              j.salary, j.description, j.created_at
       FROM jobs j
       WHERE (? = '' OR j.title LIKE ? OR j.company LIKE ? OR j.location LIKE ?)
       ORDER BY j.created_at DESC LIMIT ? OFFSET ?`,
      [search, like, like, like, limit, offset]
    );
    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM jobs
       WHERE (? = '' OR title LIKE ? OR company LIKE ? OR location LIKE ?)`,
      [search, like, like, like]
    );
    const total = countRows[0].total;
    return res.json({ page, limit, total, totalPages: Math.ceil(total / limit), jobs });
  } catch (error) {
    console.error('Get jobs error:', error);
    return res.status(500).json({ message: 'Failed to fetch jobs.' });
  }
}

async function getJobById(req, res) {
  try {
    const [jobs] = await pool.query('SELECT * FROM jobs WHERE id = ?', [req.params.id]);
    if (!jobs.length) return res.status(404).json({ message: 'Job not found.' });
    return res.json({ job: jobs[0] });
  } catch (error) {
    console.error('Get job error:', error);
    return res.status(500).json({ message: 'Failed to fetch job.' });
  }
}

module.exports = { createJob, getJobs, getJobById };
