const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { verifyToken, authorizeRole } = require('../middleware/authMiddleware');
const {
  downloadResume, applyToJob, getMyApplications, getJobApplications, updateApplicationStatus
} = require('../controllers/applicationController');

const router = express.Router();
const uploadDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeName}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== '.pdf' && ext !== '.doc' && ext !== '.docx') {
      return cb(new Error('Only PDF, DOC and DOCX resumes are allowed.'));
    }
    return cb(null, true);
  }
});

router.post(
  '/jobs/:jobId/apply',
  verifyToken,
  authorizeRole('job_seeker'),
  upload.single('resume'),
  applyToJob
);
router.get('/my', verifyToken, authorizeRole('job_seeker'), getMyApplications);
router.get(
  '/jobs/:jobId',
  verifyToken,
  authorizeRole('employer', 'admin'),
  getJobApplications
);
router.patch(
  '/:applicationId/status',
  verifyToken,
  authorizeRole('employer', 'admin'),
  updateApplicationStatus
);

router.get('/:applicationId/resume', verifyToken, authorizeRole('employer', 'admin'), downloadResume);

module.exports = router;
