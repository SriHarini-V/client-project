const pool = require('../config/db');
const fs = require('fs');
const path = require('path');
const parseId = require('../utils/parseId');

const discard = (file) => file && fs.unlink(file.path, () => {});

async function applyToJob(req, res) {
  try {
    const jobId = parseId(req.params.jobId);
    if (!jobId || !req.file) {
      discard(req.file);
      return res.status(400).json({ message: 'A valid job ID and resume file are required.' });
    }

    const { rows: jobs } = await pool.query('SELECT id FROM jobs WHERE id = $1', [jobId]);
    if (!jobs.length) {
      discard(req.file);
      return res.status(404).json({ message: 'Job not found.' });
    }

    const { rows: created } = await pool.query(
      'INSERT INTO applications (job_id, applicant_id, resume_path) VALUES ($1, $2, $3) RETURNING id',
      [jobId, req.user.id, req.file.path.replace(/\\\\/g, '/')]
    );
    return res.status(201).json({ message: 'Application submitted successfully.', applicationId: created[0].id });
  } catch (error) {
    discard(req.file);
    if (error.code === '23505') {
      return res.status(409).json({ message: 'You have already applied for this job.' });
    }
    console.error('Apply error:', error);
    return res.status(500).json({ message: 'Failed to submit application.' });
  }
}

async function getMyApplications(req, res) {
  try {
    const { rows } = await pool.query(
      `SELECT a.id, a.job_id, a.status, a.resume_path, a.applied_at,
              j.title, j.company, j.location
       FROM applications a JOIN jobs j ON j.id = a.job_id
       WHERE a.applicant_id = $1 ORDER BY a.applied_at DESC`,
      [req.user.id]
    );
    return res.json({ applications: rows });
  } catch (error) {
    console.error('My applications error:', error);
    return res.status(500).json({ message: 'Failed to fetch applications.' });
  }
}

async function getJobApplications(req, res) {
  try {
    const jobId = parseId(req.params.jobId);
    const status = String(req.query.status || '').trim();
    const allowed = ['pending', 'reviewed', 'shortlisted', 'rejected'];
    if (status && !allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid application status.' });
    }

    if (!jobId) return res.status(404).json({ message: 'Job not found for this employer.' });

    const { rows: ownedJobs } = await pool.query("SELECT id FROM jobs WHERE id = $1 AND ($2 = 'admin' OR employer_id = $3)", [jobId, req.user.role, req.user.id]);
    if (!ownedJobs.length) return res.status(404).json({ message: 'Job not found for this employer.' });

    const params = [jobId];
    let sql = `SELECT a.id, a.job_id, a.applicant_id, a.resume_path, a.status, a.applied_at,
                      u.name AS applicant_name, u.email AS applicant_email
               FROM applications a JOIN users u ON u.id = a.applicant_id
               WHERE a.job_id = $1`;
    if (status) { sql += ' AND a.status = $2'; params.push(status); }
    sql += ' ORDER BY a.applied_at DESC';

    const { rows: applications } = await pool.query(sql, params);
    return res.json({ applications });
  } catch (error) {
    console.error('Job applications error:', error);
    return res.status(500).json({ message: 'Failed to fetch applications.' });
  }
}

async function updateApplicationStatus(req, res) {
  try {
    const { status } = req.body || {};
    const allowed = ['pending', 'reviewed', 'shortlisted', 'rejected'];
    if (!allowed.includes(status)) return res.status(400).json({ message: 'Invalid application status.' });

    const applicationId = parseId(req.params.applicationId);
    if (!applicationId) return res.status(404).json({ message: 'Application not found.' });

    const { rowCount } = await pool.query(
      `UPDATE applications a SET status = $1
       FROM jobs j
       WHERE j.id = a.job_id AND a.id = $2 AND ($3 = 'admin' OR j.employer_id = $4)`,
      [status, applicationId, req.user.role, req.user.id]
    );
    if (!rowCount) return res.status(404).json({ message: 'Application not found.' });
    return res.json({ message: 'Application status updated successfully.' });
  } catch (error) {
    console.error('Update application error:', error);
    return res.status(500).json({ message: 'Failed to update application status.' });
  }
}

async function downloadResume(req, res) {
  try {
    const applicationId = parseId(req.params.applicationId);
    if (!applicationId) return res.status(404).json({ message: 'Application not found.' });
    const { rows } = await pool.query(
      `SELECT a.resume_path FROM applications a JOIN jobs j ON j.id = a.job_id
       WHERE a.id = $1 AND ($2 = 'admin' OR j.employer_id = $3)`,
      [applicationId, req.user.role, req.user.id]
    );
    if (!rows.length) return res.status(404).json({ message: 'Application not found.' });
    const file = path.join(__dirname, '..', 'uploads', path.basename(rows[0].resume_path));
    if (!fs.existsSync(file)) return res.status(404).json({ message: 'Resume file is missing.' });
    return res.download(file);
  } catch (error) {
    console.error('Resume download error:', error);
    return res.status(500).json({ message: 'Failed to download resume.' });
  }
}

module.exports = { downloadResume, applyToJob, getMyApplications, getJobApplications, updateApplicationStatus };
