const pool = require('../config/db');

async function applyToJob(req, res) {
  try {
    const jobId = Number.parseInt(req.params.jobId, 10);
    if (!jobId || !req.file) {
      return res.status(400).json({ message: 'A valid job ID and resume file are required.' });
    }

    const [jobs] = await pool.query('SELECT id FROM jobs WHERE id = ?', [jobId]);
    if (!jobs.length) return res.status(404).json({ message: 'Job not found.' });

    const [result] = await pool.query(
      'INSERT INTO applications (job_id, applicant_id, resume_path) VALUES (?, ?, ?)',
      [jobId, req.user.id, req.file.path.replace(/\\\\/g, '/')]
    );
    return res.status(201).json({ message: 'Application submitted successfully.', applicationId: result.insertId });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'You have already applied for this job.' });
    }
    console.error('Apply error:', error);
    return res.status(500).json({ message: 'Failed to submit application.' });
  }
}

async function getMyApplications(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT a.id, a.job_id, a.status, a.resume_path, a.applied_at,
              j.title, j.company, j.location
       FROM applications a JOIN jobs j ON j.id = a.job_id
       WHERE a.applicant_id = ? ORDER BY a.applied_at DESC`,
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
    const jobId = Number.parseInt(req.params.jobId, 10);
    const status = String(req.query.status || '').trim();
    const allowed = ['pending', 'reviewed', 'shortlisted', 'rejected'];
    if (status && !allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid application status.' });
    }

    const [ownedJobs] = await pool.query('SELECT id FROM jobs WHERE id = ? AND employer_id = ?', [jobId, req.user.id]);
    if (!ownedJobs.length) return res.status(404).json({ message: 'Job not found for this employer.' });

    const params = [jobId];
    let sql = `SELECT a.id, a.job_id, a.applicant_id, a.resume_path, a.status, a.applied_at,
                      u.name AS applicant_name, u.email AS applicant_email
               FROM applications a JOIN users u ON u.id = a.applicant_id
               WHERE a.job_id = ?`;
    if (status) { sql += ' AND a.status = ?'; params.push(status); }
    sql += ' ORDER BY a.applied_at DESC';

    const [applications] = await pool.query(sql, params);
    return res.json({ applications });
  } catch (error) {
    console.error('Job applications error:', error);
    return res.status(500).json({ message: 'Failed to fetch applications.' });
  }
}

async function updateApplicationStatus(req, res) {
  try {
    const { status } = req.body;
    const allowed = ['pending', 'reviewed', 'shortlisted', 'rejected'];
    if (!allowed.includes(status)) return res.status(400).json({ message: 'Invalid application status.' });

    const [result] = await pool.query(
      `UPDATE applications a JOIN jobs j ON j.id = a.job_id
       SET a.status = ? WHERE a.id = ? AND j.employer_id = ?`,
      [status, req.params.applicationId, req.user.id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: 'Application not found.' });
    return res.json({ message: 'Application status updated successfully.' });
  } catch (error) {
    console.error('Update application error:', error);
    return res.status(500).json({ message: 'Failed to update application status.' });
  }
}

module.exports = { applyToJob, getMyApplications, getJobApplications, updateApplicationStatus };
