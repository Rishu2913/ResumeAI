const {
  isSectionHeading,
  isStopSection,
  isBulletLine,
  stripBulletMarker
} = require('./sectionMatcher');

// Comprehensive date range pattern supporting full/abbreviated months and year ranges
const dateRangePattern = /(?:(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s*\.?\s*\d{2,4}(?:\s*[-–—]\s*(?:(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s*\.?\s*\d{2,4}|present|current|till\s*now))?|\b20\d{2}\s*[-–—]\s*(?:20\d{2}|present|current|till\s*now))/i;

/**
 * Cleans extracted technology token strings and filters out numbers, dates, and prose
 * @param {string} rawString
 * @returns {string[]}
 */
const cleanTechTokens = (rawString) => {
  if (!rawString || typeof rawString !== 'string') return [];

  // Remove dates, month names, and year patterns from technology string
  const withoutDates = rawString
    .replace(/(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s*\.?\s*\d{0,4}/gi, '')
    .replace(/\b20\d{2}\b/g, '')
    .replace(/[-–—]/g, ' ')
    .trim();

  return withoutDates
    .split(/[,/|]/)
    .map(t => t.trim())
    .filter(t => (
      t.length > 0 &&
      t.length < 30 &&
      !/\b(?:developed|implemented|built|managed|assisted|created)\b/i.test(t)
    ));
};

/**
 * Extracts technologies from a project title or metadata line
 * Supports parentheses, pipe separators, and em/en-dash formats
 *
 * @param {string} line
 * @returns {string[]}
 */
const parseTechFromLine = (line) => {
  if (!line || typeof line !== 'string') return [];

  // 1. Parentheses: Project Name (React, Node.js, MongoDB)
  const parenMatch = line.match(/\(([^)]+)\)/);
  if (parenMatch) {
    const list = cleanTechTokens(parenMatch[1]);
    if (list.length > 0) return list;
  }

  // 2. Pipe separator: Project Title | React, Node.js, MongoDB Nov 2025 - Jan 2026
  if (line.includes('|')) {
    const parts = line.split('|');
    if (parts.length >= 2) {
      const list = cleanTechTokens(parts[1]);
      if (list.length > 0) return list;
    }
  }

  // 3. Em-dash or en-dash: MindCare — HTML, CSS, JavaScript, MongoDB: Sep 2025
  const dashMatch = line.match(/^[^\u2014\u2013—–]+[\u2014\u2013—–]\s*([a-zA-Z0-9+#.\s,/]+?)(?::|\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|\d{4}))/i);
  if (dashMatch && dashMatch[1]) {
    const list = cleanTechTokens(dashMatch[1]);
    if (list.length > 1) return list;
  }

  return [];
};

/**
 * Extracts structured projects from raw resume text
 *
 * @param {string} text - Raw extracted resume text
 * @returns {Array<{ name: string, technologies: string[], description: string[] }>}
 */
const extractProjects = (text) => {
  if (!text || typeof text !== 'string') {
    return [];
  }

  const lines = text
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line.length > 0);

  const projects = [];
  let insideProjectsSection = false;
  let currentProject = null;

  for (const line of lines) {
    // Start of Projects section
    if (!insideProjectsSection && isSectionHeading(line, 'projects')) {
      insideProjectsSection = true;
      continue;
    }

    // Stop when another major section starts
    if (insideProjectsSection && isStopSection(line, 'projects')) {
      break;
    }

    if (!insideProjectsSection) {
      continue;
    }

    const isBullet = isBulletLine(line);
    const isStandaloneTechLine = line.startsWith('(') && line.endsWith(')');

    // Separate technology line directly under title, e.g. (React, Node.js, MongoDB)
    if (currentProject && isStandaloneTechLine) {
      const standaloneTechs = cleanTechTokens(line.slice(1, -1));
      if (standaloneTechs.length > 0) {
        currentProject.technologies = standaloneTechs;
        continue;
      }
    }

    const hasDate = dateRangePattern.test(line);
    const hasTechSeparator = !isBullet && !isStandaloneTechLine && (
      line.includes('|') ||
      /\([a-zA-Z0-9+#.,\s/]+\)/.test(line) ||
      /^[^\u2014\u2013—–]+[\u2014\u2013—–]\s*[a-zA-Z0-9+#.\s,/]+?:/i.test(line)
    );

    // Support standalone project titles without dates or tech separators
    const isStandaloneTitleCandidate =
      !isBullet &&
      !isStandaloneTechLine &&
      !hasDate &&
      !hasTechSeparator &&
      line.length >= 3 &&
      line.length <= 70 &&
      !line.endsWith('.') &&
      /^[A-Z0-9]/.test(line) &&
      !/^(?:and|or|with|to|for|in|by|from|using|including|developed|built|implemented|designed|created|assisted|managed)\b/i.test(line) &&
      (!currentProject || currentProject.description.length > 0);

    const isProjectTitle = !isBullet && !isStandaloneTechLine && (hasDate || hasTechSeparator || isStandaloneTitleCandidate);

    if (isProjectTitle) {
      if (currentProject) {
        projects.push(currentProject);
      }

      const technologies = parseTechFromLine(line);

      currentProject = {
        name: line,
        technologies,
        description: []
      };

      continue;
    }

    // Skip content before first project title is recognized
    if (!currentProject) {
      continue;
    }

    // Bullet point description
    if (isBullet) {
      const desc = stripBulletMarker(line);
      if (desc) {
        currentProject.description.push(desc);
      }
      continue;
    }

    // Continuation line of previous bullet point
    if (currentProject.description.length > 0) {
      const lastIndex = currentProject.description.length - 1;
      currentProject.description[lastIndex] += ` ${line}`;
    }
  }

  // Push final project
  if (currentProject) {
    projects.push(currentProject);
  }

  return projects;
};

module.exports = {
  extractProjects
};