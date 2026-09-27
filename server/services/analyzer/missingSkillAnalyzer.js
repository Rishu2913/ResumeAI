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
  ]
};

const analyzeMissingSkills = (resumeSkills, targetRole) => {
  if (!targetRole) {
    return {
      requiredSkills: [],
      matchedSkills: [],
      missingSkills: []
    };
  }

  const normalizedRole = targetRole.trim().toLowerCase();

  const requiredSkills = roleSkills[normalizedRole] || [];

  const normalizedResumeSkills = resumeSkills.map(skill =>
    skill.toLowerCase()
  );

  const matchedSkills = requiredSkills.filter(skill =>
    normalizedResumeSkills.includes(skill.toLowerCase())
  );

  const missingSkills = requiredSkills.filter(
    skill => !normalizedResumeSkills.includes(skill.toLowerCase())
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