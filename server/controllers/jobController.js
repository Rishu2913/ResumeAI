const mongoose = require('mongoose');
const Job = require('../models/Job');
const {
  seedDemoJobsIfEmpty,
  getRecommendationsForUser,
  matchSingleJobForUser
} = require('../services/jobRecommendationService');

/**
 * Get all active job listings with optional filtering
 * GET /api/jobs
 * Public / Authenticated
 */
const getAllJobs = async (req, res) => {
  try {
    await seedDemoJobsIfEmpty();

    const { search, experienceLevel, employmentType } = req.query;
    const filter = { isActive: true };

    if (experienceLevel) {
      filter.experienceLevel = experienceLevel;
    }

    if (employmentType) {
      filter.employmentType = employmentType;
    }

    if (search && typeof search === 'string' && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { title: searchRegex },
        { company: searchRegex },
        { description: searchRegex },
        { requiredSkills: searchRegex }
      ];
    }

    const jobs = await Job.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: jobs.length,
      jobs
    });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching job listings'
    });
  }
};

/**
 * Get a single job listing by ID
 * GET /api/jobs/:id
 * Public / Authenticated
 */
const getJobById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({
        success: false,
        message: 'Job listing not found'
      });
    }

    const job = await Job.findById(id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job listing not found'
      });
    }

    return res.status(200).json({
      success: true,
      job
    });
  } catch (error) {
    console.error('Error fetching job by ID:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching job listing'
    });
  }
};

/**
 * Get personalized job recommendations for the authenticated user
 * GET /api/jobs/recommendations
 * Authenticated
 */
const getRecommendations = async (req, res) => {
  try {
    const { resumeId } = req.query;

    if (resumeId && !mongoose.Types.ObjectId.isValid(resumeId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid resume ID format'
      });
    }

    const result = await getRecommendationsForUser(req.user.id, { resumeId });

    if (!result.success && result.error === 'NO_RESUME') {
      return res.status(404).json({
        success: false,
        message: result.message,
        recommendations: []
      });
    }

    return res.status(200).json({
      success: true,
      count: result.recommendations.length,
      resume: result.resume,
      recommendations: result.recommendations,
      message: result.message || undefined
    });
  } catch (error) {
    console.error('Error generating job recommendations:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while generating recommendations'
    });
  }
};

/**
 * Match the authenticated user's resume against a specific single job
 * GET /api/jobs/:id/match
 * Authenticated
 */
const matchJobWithResume = async (req, res) => {
  try {
    const { id } = req.params;
    const { resumeId } = req.query;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({
        success: false,
        message: 'Job listing not found'
      });
    }

    if (resumeId && !mongoose.Types.ObjectId.isValid(resumeId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid resume ID format'
      });
    }

    const result = await matchSingleJobForUser(req.user.id, id, { resumeId });

    if (!result.success) {
      const statusCode = result.error === 'JOB_NOT_FOUND' || result.error === 'NO_RESUME' ? 404 : 400;
      return res.status(statusCode).json({
        success: false,
        message: result.message
      });
    }

    return res.status(200).json(result);
  } catch (error) {
    console.error('Error matching job with resume:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while matching job'
    });
  }
};

module.exports = {
  getAllJobs,
  getJobById,
  getRecommendations,
  matchJobWithResume
};
