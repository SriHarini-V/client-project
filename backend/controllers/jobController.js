const pool = require('../config/db');
const { clean, hasText } = require('../utils/sanitize');
const parseId = require('../utils/parseId');

async function createJob(req, res) {
  try {
    const { title, company, location, job_type, salary, description } = req.body || {};
    const safeDescription = clean(description);
    if (!title || !company || !hasText(safeDescription)) {
      return res.status(400).json({ message: 'Title, company and description are required.' });
    }

    const limits = [[title, 150], [company, 150], [location, 150], [job_type, 50], [salary, 100]];
    if (limits.some(([value, max]) => value && String(value).length > max)) {
      return res.status(400).json({ message: 'One of the fields is too long.' });
    }

    const { rows } = await pool.query(
      `INSERT INTO jobs (employer_id, title, company, location, job_type, salary, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [req.user.id, title, company, location || null, job_type || null, salary || null, safeDescription]
    );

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

    const { rows: jobs } = await pool.query(
      `SELECT j.id, j.employer_id, j.title, j.company, j.location, j.job_type,
              j.salary, j.description, j.created_at
       FROM jobs j
       WHERE ($1 = '' OR j.title ILIKE $2 OR j.company ILIKE $2 OR j.location ILIKE $2)
       ORDER BY j.created_at DESC, j.id DESC LIMIT $3 OFFSET $4`,
      [search, like, limit, offset]
    );
    const { rows: countRows } = await pool.query(
      `SELECT COUNT(*)::int AS total FROM jobs
       WHERE ($1 = '' OR title ILIKE $2 OR company ILIKE $2 OR location ILIKE $2)`,
      [search, like]
    );
    const total = countRows[0].total;
    jobs.forEach((job) => { job.description = clean(job.description); });
    return res.json({ page, limit, total, totalPages: Math.ceil(total / limit), jobs });
  } catch (error) {
    console.error('Get jobs error:', error);
    return res.status(500).json({ message: 'Failed to fetch jobs.' });
  }
}

async function getJobById(req, res) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(404).json({ message: 'Job not found.' });

    const { rows: jobs } = await pool.query('SELECT * FROM jobs WHERE id = $1', [id]);
    if (!jobs.length) return res.status(404).json({ message: 'Job not found.' });
    jobs[0].description = clean(jobs[0].description);
    return res.json({ job: jobs[0] });
  } catch (error) {
    console.error('Get job error:', error);
    return res.status(500).json({ message: 'Failed to fetch job.' });
  }
}

// Employers see their own jobs; admins see all jobs.
async function getManagedJobs(req, res) {
  try {
    const { rows } = await pool.query(
      `SELECT id, title, company FROM jobs WHERE ($1 = 'admin' OR employer_id = $2) ORDER BY id DESC`,
      [req.user.role, req.user.id]
    );
    return res.json({ jobs: rows });
  } catch (error) {
    console.error('Managed jobs error:', error);
    return res.status(500).json({ message: 'Failed to fetch jobs.' });
  }
}

module.exports = { getManagedJobs, createJob, getJobs, getJobById };
