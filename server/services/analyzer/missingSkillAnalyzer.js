const roleSkills = {
  'backend developer': [
    'Node.js',
    'Express.js',
    'MongoDB',
    'SQL',
    'Git',
    'REST API',
    'JWT',
    'Docker',
    'Testing'
  ],

  'frontend developer': [
    'HTML',
    'CSS',
    'JavaScript',
    'React',
    'Git',
    'REST API',
    'Responsive Design',
    'Testing'
  ],

  'full stack developer': [
    'HTML',
    'CSS',
    'JavaScript',
    'React',
    'Node.js',
    'Express.js',
    'MongoDB',
    'SQL',
    'Git',
    'REST API',
    'JWT'
  ],

  'machine learning engineer': [
    'Python',
    'NumPy',
    'Pandas',
    'Scikit-learn',
    'Machine Learning',
    'SQL',
    'Git'
  ],

  'software engineer': [
    'Data Structures',
    'Algorithms',
    'OOP',
    'Git',
    'SQL',
    'REST API',
    'Testing',
    'DBMS'
  ]
};

// Aliases mapping common job title variations to canonical role keys
const roleAliases = {
  'backend': 'backend developer',
  'backend developer': 'backend developer',
  'backend engineer': 'backend developer',
  'frontend': 'frontend developer',
  'frontend developer': 'frontend developer',
  'frontend engineer': 'frontend developer',
  'fullstack': 'full stack developer',
  'full stack': 'full stack developer',
  'full stack developer': 'full stack developer',
  'full stack engineer': 'full stack developer',
  'ml': 'machine learning engineer',
  'ml engineer': 'machine learning engineer',
  'machine learning': 'machine learning engineer',
  'machine learning engineer': 'machine learning engineer',
  'software engineer': 'software engineer',
  'software developer': 'software engineer',
  'sde': 'software engineer'
};

/**
 * Normalizes skill strings by removing non-alphanumeric characters for flexible matching
 * @param {string} skill
 * @returns {string}
 */
const normalizeSkillToken = (skill) => (skill || '').toLowerCase().replace(/[^a-z0-9]/g, '');

/**
 * Analyzes target role skill coverage and returns matched and missing skills
 *
 * @param {string[]} [resumeSkills=[]] - List of skills extracted from resume
 * @param {string} [targetRole=''] - User-specified target career role
 * @returns {{ requiredSkills: string[], matchedSkills: string[], missingSkills: string[] }}
 */
const analyzeMissingSkills = (resumeSkills = [], targetRole = '') => {
  const safeResumeSkills = Array.isArray(resumeSkills) ? resumeSkills : [];

  if (!targetRole || typeof targetRole !== 'string' || !targetRole.trim()) {
    return {
      requiredSkills: [],
      matchedSkills: [],
      missingSkills: []
    };
  }

  // Normalize role input: replace hyphens/underscores and collapse whitespace
  const cleanInputRole = targetRole
    .trim()
    .toLowerCase()
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ');

  const canonicalRole = roleAliases[cleanInputRole] || cleanInputRole;
  const requiredSkills = roleSkills[canonicalRole] || [];

  if (requiredSkills.length === 0) {
    return {
      requiredSkills: [],
      matchedSkills: [],
      missingSkills: []
    };
  }

  const normalizedResumeTokens = safeResumeSkills
    .filter(skill => typeof skill === 'string')
    .map(normalizeSkillToken);

  const matchedSkills = requiredSkills.filter(reqSkill => {
    const reqToken = normalizeSkillToken(reqSkill);
    return normalizedResumeTokens.some(candidateToken => (
      candidateToken === reqToken ||
      (reqToken === 'expressjs' && candidateToken === 'express') ||
      (reqToken === 'nodejs' && candidateToken === 'node')
    ));
  });

  const missingSkills = requiredSkills.filter(
    reqSkill => !matchedSkills.includes(reqSkill)
  );

  return {
    requiredSkills,
    matchedSkills,
    missingSkills
  };
};

module.exports = {
  analyzeMissingSkills,
  roleSkills,
  roleAliases,
  normalizeSkillToken
};