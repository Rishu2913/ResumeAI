/**
 * Calculates ResumeAI ATS-style explainable score out of 100.
 *
 * Scoring breakdown:
 * - Target-role skill match: up to 40 points
 * - Education: up to 15 points
 * - Projects: up to 15 points
 * - Experience: up to 10 points
 * - Essential resume content: up to 10 points
 * - Resume completeness: up to 10 points
 */
const calculateATSScore = ({
  skills = [],
  education = [],
  experience = [],
  projects = [],
  skillAnalysis = {},
  extractedText = '',
  targetRole = ''
} = {}) => {
  // 1. Target-role skill match: maximum 40 points
  let skillMatch = 0;
  const hasTargetRole = typeof targetRole === 'string' && targetRole.trim().length > 0;
  const requiredSkills =
    skillAnalysis && Array.isArray(skillAnalysis.requiredSkills)
      ? skillAnalysis.requiredSkills
      : [];
  const matchedSkills =
    skillAnalysis && Array.isArray(skillAnalysis.matchedSkills)
      ? skillAnalysis.matchedSkills
      : [];

  if (hasTargetRole && requiredSkills.length > 0) {
    skillMatch = Math.round((matchedSkills.length / requiredSkills.length) * 40);
  } else if (!hasTargetRole && Array.isArray(skills) && skills.length > 0) {
    // If no target role is specified, score based on general technical skill breadth (up to 40 points)
    skillMatch = Math.min(40, Math.round((skills.length / 8) * 40));
  }

  // 2. Education: maximum 15 points
  const hasEducation = Array.isArray(education) && education.length > 0;
  const educationScore = hasEducation ? 15 : 0;

  // 3. Projects: maximum 15 points (0 = 0, 1 = 8, 2+ = 15)
  const projectCount = Array.isArray(projects) ? projects.length : 0;
  let projectsScore = 0;
  if (projectCount >= 2) {
    projectsScore = 15;
  } else if (projectCount === 1) {
    projectsScore = 8;
  }

  // 4. Experience: maximum 10 points
  const hasExperience = Array.isArray(experience) && experience.length > 0;
  const experienceScore = hasExperience ? 10 : 0;

  // 5. Essential resume content: maximum 10 points (2 points each)
  const lowerText = (typeof extractedText === 'string' ? extractedText : '').toLowerCase();
  const essentialKeywords = ['summary', 'education', 'skills', 'projects', 'experience'];
  let essentialContent = 0;

  essentialKeywords.forEach(keyword => {
    if (lowerText.includes(keyword)) {
      essentialContent += 2;
    }
  });

  // 6. Resume completeness: maximum 10 points (2 points each)
  let completeness = 0;

  if (hasTargetRole) {
    completeness += 2;
  }
  if (Array.isArray(skills) && skills.length > 0) {
    completeness += 2;
  }
  if (hasEducation) {
    completeness += 2;
  }
  if (projectCount > 0) {
    completeness += 2;
  }
  if (typeof extractedText === 'string' && extractedText.trim().length > 0) {
    completeness += 2;
  }

  // Calculate total score, rounded and capped at 100
  const rawTotal =
    skillMatch +
    educationScore +
    projectsScore +
    experienceScore +
    essentialContent +
    completeness;
  const totalScore = Math.max(0, Math.min(100, Math.round(rawTotal)));

  return {
    totalScore,
    breakdown: {
      skillMatch: Math.round(skillMatch),
      education: Math.round(educationScore),
      projects: Math.round(projectsScore),
      experience: Math.round(experienceScore),
      essentialContent: Math.round(essentialContent),
      completeness: Math.round(completeness)
    }
  };
};

module.exports = {
  calculateATSScore
};
