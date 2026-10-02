/**
 * Reusable Section Heading and Bullet Matcher for ResumeAI
 *
 * Normalizes and classifies resume section headings and list bullet markers.
 * Keeps heading matching logic consistent across all extractors and analyzers.
 */

// Comprehensive regex patterns for major resume sections
const SECTION_PATTERNS = {
  education: /^(education|educational qualification(s)?|academic background|academic detail(s)?|academics|academic history|academic record|education & certification(s)?|education and training)$/i,
  experience: /^(experience|work experience|professional experience|previous work experience( summary)?|work experience summary|work history|employment history|internship(s)?|internship experience|professional background)$/i,
  projects: /^(projects|academic projects|personal projects|technical projects|key projects|projects and work|software projects|selected projects)$/i,
  skills: /^(skills|technical skills|core skills|key skills|skill set|skills & abilities|skills & competencies|technologies|technical proficiencies|programming skills)$/i,
  summary: /^(summary|professional summary|career objective|objective|about me|profile|executive summary)$/i,
  certifications: /^(certifications?|certificates?|licenses? & certifications?|courses? & certifications?)$/i,
  achievements: /^(achievements?|honors? & awards?|accomplishments?|co-curricular activities|extracurricular activities)$/i,
  personal: /^(personal details?|personal information|declaration)$/i
};

// Recognized bullet markers including Unicode variants (middle dot, en-dash, em-dash, bullets)
const BULLET_REGEX = /^[•·*–—\-\u2022\u00B7\u2013\u2014►▸]\s*/;
const NUMBERED_BULLET_REGEX = /^\d+[.)]\s+/;

/**
 * Strips leading bullet marker or number from a line
 * @param {string} line
 * @returns {string}
 */
const stripBulletMarker = (line) => {
  if (!line || typeof line !== 'string') return '';
  return line
    .replace(BULLET_REGEX, '')
    .replace(NUMBERED_BULLET_REGEX, '')
    .trim();
};

/**
 * Checks if a line starts with a bullet point marker
 * @param {string} line
 * @returns {boolean}
 */
const isBulletLine = (line) => {
  if (!line || typeof line !== 'string') return false;
  const trimmed = line.trim();
  return BULLET_REGEX.test(trimmed) || NUMBERED_BULLET_REGEX.test(trimmed);
};

/**
 * Cleans and normalizes a candidate heading line
 * Strips leading bullets/numbers, trailing colons/dashes, and checks length
 *
 * @param {string} line
 * @returns {string|null} Normalized section name or null if not a heading
 */
const normalizeHeading = (line) => {
  if (!line || typeof line !== 'string') return null;

  const trimmed = line.trim();
  // Headings are concise title lines (typically <= 50 characters)
  if (trimmed.length === 0 || trimmed.length > 50) return null;

  // Clean leading bullets, trailing colons, dashes, and whitespace
  const cleaned = trimmed
    .replace(/^[•·*–—\-\u2022\u00B7\u2013\u2014►▸\d.)\s]+/u, '')
    .replace(/[:\-–—\s]+$/u, '')
    .trim();

  if (cleaned.length === 0) return null;

  for (const [sectionName, pattern] of Object.entries(SECTION_PATTERNS)) {
    if (pattern.test(cleaned)) {
      return sectionName;
    }
  }

  return null;
};

/**
 * Checks if a line marks the beginning of a specific section
 *
 * @param {string} line
 * @param {string} targetSection - e.g. 'education', 'experience', 'projects', 'skills'
 * @returns {boolean}
 */
const isSectionHeading = (line, targetSection) => {
  const detected = normalizeHeading(line);
  return detected === targetSection;
};

/**
 * Checks if a line indicates a transition to another major resume section
 *
 * @param {string} line
 * @param {string} currentSection - Currently active section to ignore
 * @returns {boolean}
 */
const isStopSection = (line, currentSection) => {
  const detected = normalizeHeading(line);
  if (!detected) return false;
  // If the detected heading is the same as current section, it's not a stop section (e.g. sub-skills)
  return detected !== currentSection;
};

module.exports = {
  SECTION_PATTERNS,
  stripBulletMarker,
  isBulletLine,
  normalizeHeading,
  isSectionHeading,
  isStopSection
};
