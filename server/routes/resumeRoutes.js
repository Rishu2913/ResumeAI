const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const uploadMiddleware = require('../middleware/uploadMiddleware');
const {
  uploadResume,
  getUserResumes,
  getResumeById
} = require('../controllers/resumeController');

const router = express.Router();

router.post('/upload', authMiddleware, uploadMiddleware, uploadResume);
router.get('/', authMiddleware, getUserResumes);
router.get('/:id', authMiddleware, getResumeById);

module.exports = router;
