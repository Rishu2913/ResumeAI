const {
  isSectionHeading,
  isStopSection,
  stripBulletMarker
} = require('./sectionMatcher');

// Common keywords present in tabular education headers
const tableHeaderKeywords = [
  'course',
  'degree',
  'qualification',
  'institution',
  'college',
  'school',
  'university',
  'board',
  'year',
  'passing',
  'result',
  'percentage',
  'cgpa',
  'marks'
];

/**
 * Extracts education entries from raw resume text.
 * Supports standard multi-line resumes and table-like structures from DOCX.
 *
 * @param {string} text - Extracted raw resume text
 * @returns {string[]} Array of extracted education strings
 */
const extractEducation = (text) => {
  if (!text || typeof text !== 'string') {
    return [];
  }

  const lines = text
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line.length > 0);

  const rawSectionLines = [];
  let insideEducationSection = false;

  for (const line of lines) {
    // Start of Education section
    if (!insideEducationSection && isSectionHeading(line, 'education')) {
      insideEducationSection = true;
      continue;
    }

    // Stop when another major section starts
    if (insideEducationSection && isStopSection(line, 'education')) {
      break;
    }

    if (insideEducationSection) {
      rawSectionLines.push(line);
    }
  }

  if (rawSectionLines.length === 0) {
    return [];
  }

  // Check if initial lines represent table column headers (e.g. from DOCX tables)
  const headerIndices = [];
  for (let i = 0; i < Math.min(rawSectionLines.length, 7); i++) {
    const lower = rawSectionLines[i].toLowerCase();
    const isHeader = tableHeaderKeywords.some(keyword => lower.includes(keyword));
    if (isHeader) {
      headerIndices.push(i);
    } else {
      break;
    }
  }

  // If at least 3 consecutive column headers are found, parse row chunks
  if (headerIndices.length >= 3) {
    const colCount = headerIndices.length;
    const dataLines = rawSectionLines.slice(colCount);
    const structuredRows = [];

    for (let i = 0; i < dataLines.length; i += colCount) {
      const chunk = dataLines.slice(i, i + colCount);
      if (chunk.length > 0) {
        const rowString = chunk
          .map(cell => stripBulletMarker(cell))
          .filter(Boolean)
          .join(' | ');

        if (rowString) {
          structuredRows.push(rowString);
        }
      }
    }

    if (structuredRows.length > 0) {
      return structuredRows;
    }
  }

  // Standard line-based education entries
  return rawSectionLines
    .map(line => stripBulletMarker(line))
    .filter(Boolean);
};

module.exports = {
  extractEducation
};