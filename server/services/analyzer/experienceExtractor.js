const {
  isSectionHeading,
  isStopSection,
  stripBulletMarker
} = require('./sectionMatcher');

/**
 * Extracts experience entries from raw resume text.
 * Captures employer, role, duration, and bullet responsibilities without inventing data.
 *
 * @param {string} text - Raw extracted resume text
 * @returns {string[]} Array of extracted experience lines
 */
const extractExperience = (text) => {
  if (!text || typeof text !== 'string') {
    return [];
  }

  const lines = text
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line.length > 0);

  const experience = [];
  let insideExperienceSection = false;

  for (const line of lines) {
    // Start of Experience section
    if (!insideExperienceSection && isSectionHeading(line, 'experience')) {
      insideExperienceSection = true;
      continue;
    }

    // Stop when another major section starts
    if (insideExperienceSection && isStopSection(line, 'experience')) {
      break;
    }

    if (insideExperienceSection) {
      const cleanLine = stripBulletMarker(line);
      if (cleanLine) {
        experience.push(cleanLine);
      }
    }
  }

  return experience;
};

module.exports = {
  extractExperience
};