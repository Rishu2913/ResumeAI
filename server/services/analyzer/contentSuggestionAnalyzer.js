/**
 * ResumeAI Content Suggestion Analyzer (Rules-based V1)
 *
 * Evaluates extracted resume data and provides actionable suggestions
 * across experience, projects, skills, education, and resume structure.
 */

/**
 * Generates rule-based content suggestions for a resume.
 *
 * @param {Object} [params={}]
 * @param {string[]} [params.skills=[]] - Extracted technical skills
 * @param {string[]} [params.education=[]] - Extracted education entries
 * @param {string[]} [params.experience=[]] - Extracted experience entries
 * @param {Array<Object>} [params.projects=[]] - Extracted project objects
 * @param {Object} [params.skillAnalysis={}] - Target-role skill analysis (missingSkills, matchedSkills, etc.)
 * @param {string} [params.extractedText=''] - Full extracted text from resume
 * @param {string} [params.targetRole=''] - Target job role
 * @returns {Array<{ category: string, priority: 'high' | 'medium' | 'low', message: string }>} Array of suggestion objects
 */
const generateContentSuggestions = ({
  skills = [],
  education = [],
  experience = [],
  projects = [],
  skillAnalysis = {},
  extractedText = '',
  targetRole = ''
} = {}) => {
  const suggestions = [];

  // Safe checks for input data
  const safeSkills = Array.isArray(skills) ? skills : [];
  const safeEducation = Array.isArray(education) ? education : [];
  const safeExperience = Array.isArray(experience) ? experience : [];
  const safeProjects = Array.isArray(projects) ? projects : [];
  const safeExtractedText = typeof extractedText === 'string' ? extractedText : '';
  const safeTargetRole = typeof targetRole === 'string' ? targetRole.trim() : '';

  // 1. Missing experience (Rule 1: medium priority)
  if (safeExperience.length === 0) {
    suggestions.push({
      category: 'content',
      priority: 'medium',
      message:
        'Add an Experience section if you have internships, freelance work, volunteering, research, or relevant practical work.'
    });
  }

  // 2. No projects (Rule 2: high priority)
  if (safeProjects.length === 0) {
    suggestions.push({
      category: 'content',
      priority: 'high',
      message: 'Add relevant projects demonstrating practical skills.'
    });
  } else if (safeProjects.length === 1) {
    // 3. Too few projects (Rule 3: medium priority - exactly 1 project)
    suggestions.push({
      category: 'content',
      priority: 'medium',
      message: 'Add at least one more relevant project.'
    });
  }

  // 4. Missing target-role skills (Rule 4: high priority)
  const missingSkills =
    skillAnalysis && Array.isArray(skillAnalysis.missingSkills)
      ? skillAnalysis.missingSkills
      : [];

  if (missingSkills.length > 0) {
    const formattedRole = safeTargetRole
      ? safeTargetRole.replace(/\b\w/g, char => char.toUpperCase())
      : '';

    const missingList = missingSkills.join(', ');
    const message = formattedRole
      ? `Consider learning or demonstrating these ${formattedRole} skills: ${missingList}.`
      : `Consider learning or demonstrating these skills: ${missingList}.`;

    suggestions.push({
      category: 'content',
      priority: 'high',
      message
    });
  }

  // 5. Empty education (Rule 5: medium priority)
  if (safeEducation.length === 0) {
    suggestions.push({
      category: 'content',
      priority: 'medium',
      message: 'Add your education or relevant certifications.'
    });
  }

  // 6. Weak project descriptions (Rule 6: medium priority)
  // Inspect every project description bullet for numbers or percentages
  if (safeProjects.length > 0) {
    let hasMetric = false;
    const metricPattern = /\d|%/;

    for (const project of safeProjects) {
      if (!project) continue;

      if (Array.isArray(project.description)) {
        for (const bullet of project.description) {
          if (typeof bullet === 'string' && metricPattern.test(bullet)) {
            hasMetric = true;
            break;
          }
        }
      } else if (typeof project.description === 'string') {
        if (metricPattern.test(project.description)) {
          hasMetric = true;
        }
      }

      if (hasMetric) break;
    }

    if (!hasMetric) {
      suggestions.push({
        category: 'content',
        priority: 'medium',
        message:
          'Add measurable impact to project descriptions, for example performance improvements, number of users, requests handled, accuracy, rankings, or percentage improvements.'
      });
    }
  }

  // 7. Missing Summary or Objective section (Rule 7: low priority)
  const hasSummary = /\b(?:summary|career\s+objective|objective|profile|about\s+me)\b/i.test(safeExtractedText);
  if (!hasSummary) {
    suggestions.push({
      category: 'content',
      priority: 'low',
      message: 'Add a concise professional summary or career objective.'
    });
  }

  // 8. Empty skills (Rule 8: high priority)
  if (safeSkills.length === 0) {
    suggestions.push({
      category: 'content',
      priority: 'high',
      message: 'Add a clearly defined technical skills section.'
    });
  }

  // 9. Avoid duplicate suggestions
  const seenMessages = new Set();
  const uniqueSuggestions = [];

  for (const item of suggestions) {
    if (!seenMessages.has(item.message)) {
      seenMessages.add(item.message);
      uniqueSuggestions.push(item);
    }
  }

  return uniqueSuggestions;
};

module.exports = {
  generateContentSuggestions
};
