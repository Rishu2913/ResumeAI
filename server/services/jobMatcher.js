/**
 * ResumeAI Rule-Based Job Matcher
 *
 * Provides transparent, deterministic skill-to-job matching.
 * Calculates exact coverage across required and preferred skills
 * without machine learning or artificial score inflation.
 */

const { normalizeSkillToken } = require('./analyzer/missingSkillAnalyzer');

/**
 * Checks if a candidate skill matches a target job skill with token normalization
 * Supports variations like Node.js / Nodejs, Express / Express.js, REST API / REST APIs
 *
 * @param {string} candidateSkill
 * @param {string} jobSkill
 * @returns {boolean}
 */
const doesSkillMatch = (candidateSkill, jobSkill) => {
  if (!candidateSkill || !jobSkill) return false;

  const candidateToken = normalizeSkillToken(candidateSkill);
  const jobToken = normalizeSkillToken(jobSkill);

  if (candidateToken === jobToken) return true;

  // Handle plural / singular variations (e.g. restapi vs restapis, algorithm vs algorithms)
  if (
    candidateToken.length > 3 &&
    jobToken.length > 3 &&
    candidateToken.replace(/s$/, '') === jobToken.replace(/s$/, '')
  ) {
    return true;
  }

  // Handle common technology synonyms
  if (
    (candidateToken === 'express' && jobToken === 'expressjs') ||
    (candidateToken === 'expressjs' && jobToken === 'express')
  ) {
    return true;
  }

  if (
    (candidateToken === 'node' && jobToken === 'nodejs') ||
    (candidateToken === 'nodejs' && jobToken === 'node')
  ) {
    return true;
  }

  return false;
};

/**
 * Matches a list of resume skills against a job's required and preferred skill lists
 *
 * @param {string[]} resumeSkills - Candidate's extracted skills
 * @param {Object} job - Job document containing requiredSkills and preferredSkills
 * @param {string} [targetRole=''] - User's optional target role for contextual explanations
 * @returns {{
 *   matchScore: number,
 *   matchedSkills: string[],
 *   missingSkills: string[],
 *   matchedPreferredSkills: string[],
 *   missingPreferredSkills: string[],
 *   reason: string
 * }}
 */
const matchResumeToJob = (resumeSkills = [], job = {}, targetRole = '') => {
  const safeResumeSkills = Array.isArray(resumeSkills) ? resumeSkills : [];
  const requiredSkills = Array.isArray(job.requiredSkills) ? job.requiredSkills : [];
  const preferredSkills = Array.isArray(job.preferredSkills) ? job.preferredSkills : [];

  // Match required skills
  const matchedSkills = [];
  const missingSkills = [];

  for (const reqSkill of requiredSkills) {
    const hasMatch = safeResumeSkills.some(candidateSkill =>
      doesSkillMatch(candidateSkill, reqSkill)
    );

    if (hasMatch) {
      matchedSkills.push(reqSkill);
    } else {
      missingSkills.push(reqSkill);
    }
  }

  // Match preferred skills
  const matchedPreferredSkills = [];
  const missingPreferredSkills = [];

  for (const prefSkill of preferredSkills) {
    const hasMatch = safeResumeSkills.some(candidateSkill =>
      doesSkillMatch(candidateSkill, prefSkill)
    );

    if (hasMatch) {
      matchedPreferredSkills.push(prefSkill);
    } else {
      missingPreferredSkills.push(prefSkill);
    }
  }

  // Compute coverage ratios
  const reqRatio =
    requiredSkills.length > 0 ? matchedSkills.length / requiredSkills.length : 1.0;
  const prefRatio =
    preferredSkills.length > 0 ? matchedPreferredSkills.length / preferredSkills.length : 0.0;

  let rawScore = 0;
  if (preferredSkills.length > 0) {
    // 80% weight on required skills, 20% weight on preferred skills
    rawScore = reqRatio * 80 + prefRatio * 20;
  } else {
    // 100% weight on required skills if no preferred skills defined
    rawScore = reqRatio * 100;
  }

  // Strictly bound between 0 and 100
  const matchScore = Math.max(0, Math.min(100, Math.round(rawScore)));

  // Generate transparent, data-driven explanation
  let reason = '';
  const totalRequired = requiredSkills.length;
  const matchedCount = matchedSkills.length;

  if (matchScore >= 80) {
    reason = `Strong skill match. You match ${matchedCount} of ${totalRequired} required skills (${matchedSkills.join(', ')}).`;
    if (matchedPreferredSkills.length > 0) {
      reason += ` Bonus match on preferred skills: ${matchedPreferredSkills.join(', ')}.`;
    }
  } else if (matchScore >= 50) {
    reason = `Moderate skill match. You match ${matchedCount} of ${totalRequired} required skills (${matchedSkills.join(', ')}), but are missing: ${missingSkills.join(', ')}.`;
  } else if (matchScore > 0) {
    reason = `Low skill match. You match ${matchedCount} of ${totalRequired} required skills, but are missing key requirements: ${missingSkills.join(', ')}.`;
  } else {
    reason = `No overlapping skills found with this position's requirements (${requiredSkills.join(', ')}).`;
  }

  // Contextual target-role note if available
  if (targetRole && typeof targetRole === 'string' && targetRole.trim()) {
    const normalizedTarget = targetRole.trim().toLowerCase();
    const normalizedJobTitle = (job.title || '').trim().toLowerCase();
    if (normalizedJobTitle.includes(normalizedTarget) || normalizedTarget.includes(normalizedJobTitle)) {
      reason += ` Aligns directly with your target role of ${targetRole.trim()}.`;
    }
  }

  return {
    matchScore,
    matchedSkills,
    missingSkills,
    matchedPreferredSkills,
    missingPreferredSkills,
    reason
  };
};

module.exports = {
  doesSkillMatch,
  matchResumeToJob
};
