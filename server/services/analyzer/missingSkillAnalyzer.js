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

const analyzeMissingSkills = (resumeSkills = [], targetRole = '') => {
  const safeResumeSkills = Array.isArray(resumeSkills) ? resumeSkills : [];

  if (!targetRole || typeof targetRole !== 'string' || !targetRole.trim()) {
    return {
      requiredSkills: [],
      matchedSkills: [],
      missingSkills: []
    };
  }

  const normalizedRole = targetRole.trim().replace(/\s+/g, ' ').toLowerCase();

  const requiredSkills = roleSkills[normalizedRole] || [];

  const normalizedResumeSkills = safeResumeSkills
    .filter(skill => typeof skill === 'string')
    .map(skill => skill.trim().toLowerCase());

  const matchedSkills = requiredSkills.filter(skill =>
    normalizedResumeSkills.includes(skill.trim().toLowerCase())
  );

  const missingSkills = requiredSkills.filter(
    skill => !normalizedResumeSkills.includes(skill.trim().toLowerCase())
  );

  return {
    requiredSkills,
    matchedSkills,
    missingSkills
  };
};

module.exports = {
  analyzeMissingSkills
};