const extractExperience = (text) => {
  const lines = text
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0);

  const experience = [];

  let insideExperienceSection = false;

  for (const line of lines) {
    const normalizedLine = line.toLowerCase();

    // Start of Experience section
    if (
      normalizedLine === 'experience' ||
      normalizedLine === 'work experience' ||
      normalizedLine === 'professional experience'
    ) {
      insideExperienceSection = true;
      continue;
    }

    // Stop when another major section starts
    if (
      insideExperienceSection &&
      [
        'education',
        'skills',
        'projects',
        'certificates',
        'certifications',
        'achievements'
      ].includes(normalizedLine)
    ) {
      break;
    }

    if (insideExperienceSection) {
      experience.push(line);
    }
  }

  return experience;
};

module.exports = {
  extractExperience
};