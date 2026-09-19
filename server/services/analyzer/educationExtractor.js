const extractEducation = (text) => {
  const lines = text
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0);

  const education = [];

  let insideEducationSection = false;

  for (const line of lines) {
    // Start of Education section
    if (line.toLowerCase() === 'education') {
      insideEducationSection = true;
      continue;
    }

    // Stop when another major section starts
    if (
      insideEducationSection &&
      [
        'skills',
        'projects',
        'experience',
        'certificates',
        'achievements'
      ].includes(line.toLowerCase())
    ) {
      break;
    }

    if (insideEducationSection) {
      education.push(line);
    }
  }

  return education;
};

module.exports = {
  extractEducation
};