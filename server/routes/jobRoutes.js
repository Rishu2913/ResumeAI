const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const {
  getAllJobs,
  getJobById,
  getRecommendations,
  matchJobWithResume
} = require('../controllers/jobController');

const router = express.Router();

// Authenticated recommendation route (declared before /:id to prevent parameter collision)
router.get('/recommendations', authMiddleware, getRecommendations);

// Public job browsing
router.get('/', getAllJobs);

// Public single job detail
router.get('/:id', getJobById);

// Authenticated single job match analysis
router.get('/:id/match', authMiddleware, matchJobWithResume);

module.exports = router;
