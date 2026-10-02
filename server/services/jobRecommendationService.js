/**
 * ResumeAI Job Recommendation Service
 *
 * Orchestrates resume retrieval, job fetching, rule-based skill matching,
 * and result ranking.
 *
 * ============================================================================
 * FUTURE ML INTEGRATION POINT:
 * ============================================================================
 * This service is designed with a pluggable architecture. Currently, it uses
 * the deterministic rule-based matcher (jobMatcher.js).
 * When you implement your ML recommendation model / Python service:
 * 1. Import your mlRecommendationService here.
 * 2. Pass resume embeddings / features and job data to your ML model.
 * 3. Blend or re-rank results using your ML model's confidence scores.
 * The controller and client API contracts will remain 100% stable and unchanged!
 * ============================================================================
 */

const Job = require('../models/Job');
const Resume = require('../models/Resume');
const { matchResumeToJob } = require('./jobMatcher');
const demoJobs = require('../data/demoJobs');

/**
 * Ensures demo jobs exist in the database if the collection is empty
 * Safe for local development and testing; will not duplicate existing jobs.
 */
const seedDemoJobsIfEmpty = async () => {
  const count = await Job.countDocuments();
  if (count === 0) {
    await Job.insertMany(demoJobs);
    console.log(`[JobRecommendationService] Seeded ${demoJobs.length} demo jobs into MongoDB.`);
  }
};

/**
 * Fetches personalized job recommendations for an authenticated user
 *
 * @param {string} userId - Authenticated user's MongoDB ObjectId
 * @param {Object} [options={}]
 * @param {string} [options.resumeId] - Optional specific resume ID to match against
 * @returns {Promise<{
 *   success: boolean,
 *   resume?: Object,
 *   recommendations: Array<Object>,
 *   message?: string
 * }>}
 */
const getRecommendationsForUser = async (userId, { resumeId } = {}) => {
  // Ensure demo jobs exist so testing always has available listings
  await seedDemoJobsIfEmpty();

  // 1. Fetch user resume (enforcing user ownership)
  let resumeQuery = { user: userId };
  if (resumeId) {
    resumeQuery._id = resumeId;
  }

  const resume = await Resume.findOne(resumeQuery).sort({ createdAt: -1 });

  if (!resume) {
    return {
      success: false,
      error: 'NO_RESUME',
      message: 'No resume found for this user. Please upload a resume first to receive job recommendations.',
      recommendations: []
    };
  }

  // 2. Fetch all active job listings
  const jobs = await Job.find({ isActive: true });

  if (!jobs || jobs.length === 0) {
    return {
      success: true,
      resume: {
        id: resume._id,
        fileName: resume.fileName,
        targetRole: resume.targetRole,
        skills: resume.skills
      },
      recommendations: [],
      message: 'No active job postings are currently available.'
    };
  }

  // 3. Rule-Based Matching Phase
  const rawRecommendations = jobs.map(job => {
    const match = matchResumeToJob(resume.skills, job, resume.targetRole);

    return {
      job: {
        id: job._id,
        title: job.title,
        company: job.company,
        location: job.location,
        description: job.description,
        requiredSkills: job.requiredSkills,
        preferredSkills: job.preferredSkills,
        experienceLevel: job.experienceLevel,
        employmentType: job.employmentType,
        education: job.education,
        source: job.source,
        applicationUrl: job.applicationUrl,
        isDemo: job.isDemo
      },
      matchScore: match.matchScore,
      matchedSkills: match.matchedSkills,
      missingSkills: match.missingSkills,
      matchedPreferredSkills: match.matchedPreferredSkills,
      missingPreferredSkills: match.missingPreferredSkills,
      reason: match.reason
    };
  });

  // 4. FUTURE ML INTEGRATION HOOK:
  // e.g.:
  // if (mlServiceEnabled) {
  //   return await mlRecommendationService.reRank(rawRecommendations, resume);
  // }

  // 5. Sort recommendations by matchScore descending
  rawRecommendations.sort((a, b) => b.matchScore - a.matchScore);

  return {
    success: true,
    resume: {
      id: resume._id,
      fileName: resume.fileName,
      targetRole: resume.targetRole,
      skills: resume.skills
    },
    recommendations: rawRecommendations
  };
};

/**
 * Matches a specific single job against the user's resume
 *
 * @param {string} userId - Authenticated user's ObjectId
 * @param {string} jobId - Target job ObjectId
 * @param {Object} [options={}]
 * @param {string} [options.resumeId] - Optional specific resume ID
 * @returns {Promise<Object>} Match result
 */
const matchSingleJobForUser = async (userId, jobId, { resumeId } = {}) => {
  let resumeQuery = { user: userId };
  if (resumeId) {
    resumeQuery._id = resumeId;
  }

  const [resume, job] = await Promise.all([
    Resume.findOne(resumeQuery).sort({ createdAt: -1 }),
    Job.findById(jobId)
  ]);

  if (!job) {
    return {
      success: false,
      error: 'JOB_NOT_FOUND',
      message: 'Job listing not found'
    };
  }

  if (!resume) {
    return {
      success: false,
      error: 'NO_RESUME',
      message: 'No resume found for this user. Please upload a resume first.'
    };
  }

  const match = matchResumeToJob(resume.skills, job, resume.targetRole);

  return {
    success: true,
    resume: {
      id: resume._id,
      fileName: resume.fileName,
      targetRole: resume.targetRole,
      skills: resume.skills
    },
    job: {
      id: job._id,
      title: job.title,
      company: job.company,
      location: job.location,
      description: job.description,
      requiredSkills: job.requiredSkills,
      preferredSkills: job.preferredSkills,
      experienceLevel: job.experienceLevel,
      employmentType: job.employmentType,
      education: job.education,
      source: job.source,
      applicationUrl: job.applicationUrl,
      isDemo: job.isDemo
    },
    matchScore: match.matchScore,
    matchedSkills: match.matchedSkills,
    missingSkills: match.missingSkills,
    matchedPreferredSkills: match.matchedPreferredSkills,
    missingPreferredSkills: match.missingPreferredSkills,
    reason: match.reason
  };
};

module.exports = {
  seedDemoJobsIfEmpty,
  getRecommendationsForUser,
  matchSingleJobForUser
};
