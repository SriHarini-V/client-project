const express = require('express');
const { createJob, getJobs, getJobById } = require('../controllers/jobController');
const { verifyToken, authorizeRole } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', getJobs);
router.get('/:id', getJobById);
router.post('/', verifyToken, authorizeRole('employer'), createJob);

module.exports = router;
