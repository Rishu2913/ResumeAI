/**
 * ResumeAI Formatting Suggestion Analyzer (Rules-based V1)
 *
 * Evaluates extracted resume text and structure for formatting and readability
 * best practices, including section completeness, contact details, resume length,
 * project bullet density, and bullet marker consistency.
 *
 * NOTE: This is a rules-based text analyzer operating on extracted resume text,
 * not the original visual PDF layout. It does not detect fonts, margins, colors,
 * columns, alignment, or exact page layout.
 */

/**
 * Generates rule-based formatting suggestions for a resume.
 *
 * @param {Object} [params={}]
 * @param {string} [params.extractedText=''] - Full extracted text from resume
 * @param {Array<string>} [params.skills=[]] - Extracted skills
 * @param {Array<string>} [params.education=[]] - Extracted education
 * @param {Array<string>} [params.experience=[]] - Extracted experience
 * @param {Array<Object>} [params.projects=[]] - Extracted project objects
 * @returns {Array<{ category: 'formatting', priority: 'high' | 'medium' | 'low', message: string }>} Array of suggestion objects
 */
const generateFormattingSuggestions = ({
  extractedText = '',
  skills = [],
  education = [],
  experience = [],
  projects = []
} = {}) => {
  const suggestions = [];

  // Defensive input handling
  const safeExtractedText = typeof extractedText === 'string' ? extractedText : '';
  const safeSkills = Array.isArray(skills) ? skills : [];
  const safeEducation = Array.isArray(education) ? education : [];
  const safeExperience = Array.isArray(experience) ? experience : [];
  const safeProjects = Array.isArray(projects) ? projects : [];

  const lines = safeExtractedText.split(/\r?\n/);
  const nonEmptyLines = lines
    .map(line => line.trim())
    .filter(line => line.length > 0);

  // 1. Missing major sections (medium priority)
  // Check case-insensitively for Skills, Education, Projects
  const majorSections = [
    {
      name: 'Skills',
      check: () => {
        const lineFound = nonEmptyLines.some(line => {
          const clean = line.toLowerCase().replace(/[:#*_\-]/g, '').trim();
          return (
            clean === 'skills' ||
            clean === 'technical skills' ||
            clean === 'key skills' ||
            clean === 'core skills' ||
            clean === 'skills & abilities'
          );
        });
        if (lineFound) return true;
        return (
          /(?:^|\n)\s*(?:[#*•\-]\s*)?(?:technical\s+|key\s+|core\s+)?skills(?:\s*[:\-]|\s*$)/im.test(
            safeExtractedText
          ) ||
          /\bskills\s*:/i.test(safeExtractedText) ||
          (!safeExtractedText.includes('\n') && /\bskills\b/i.test(safeExtractedText))
        );
      }
    },
    {
      name: 'Education',
      check: () => {
        const lineFound = nonEmptyLines.some(line => {
          const clean = line.toLowerCase().replace(/[:#*_\-]/g, '').trim();
          return clean === 'education' || clean === 'education & certifications';
        });
        if (lineFound) return true;
        return (
          /(?:^|\n)\s*(?:[#*•\-]\s*)?education(?:\s*[:\-]|\s*$)/im.test(safeExtractedText) ||
          /\beducation\s*:/i.test(safeExtractedText) ||
          (!safeExtractedText.includes('\n') && /\beducation\b/i.test(safeExtractedText))
        );
      }
    },
    {
      name: 'Projects',
      check: () => {
        const lineFound = nonEmptyLines.some(line => {
          const clean = line.toLowerCase().replace(/[:#*_\-]/g, '').trim();
          return (
            clean === 'projects' ||
            clean === 'academic projects' ||
            clean === 'personal projects' ||
            clean === 'projects and work' ||
            clean === 'key projects'
          );
        });
        if (lineFound) return true;
        return (
          /(?:^|\n)\s*(?:[#*•\-]\s*)?(?:academic\s+|personal\s+|key\s+)?projects(?:\s*[:\-]|\s*$)/im.test(
            safeExtractedText
          ) ||
          /\bprojects\s*:/i.test(safeExtractedText) ||
          (!safeExtractedText.includes('\n') && /\bprojects\b/i.test(safeExtractedText))
        );
      }
    }
  ];

  const missingMajorSections = majorSections
    .filter(section => !section.check())
    .map(section => section.name);

  if (missingMajorSections.length > 0) {
    suggestions.push({
      category: 'formatting',
      priority: 'medium',
      message: `Consider adding clearly labeled sections for: ${missingMajorSections.join(', ')}.`
    });
  }

  // 2. Missing contact information
  // Check for email address
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/;
  const hasEmail = emailRegex.test(safeExtractedText);
  if (!hasEmail) {
    suggestions.push({
      category: 'formatting',
      priority: 'high',
      message: 'Add a professional email address to the resume header.'
    });
  }

  // Check for phone-like number
  const phoneRegex = /(?:(?:\+?\d{1,3}[-.\s]*)?(?:\(\d{2,4}\)|\d{2,4})[-.\s]+\d{2,4}[-.\s]+\d{3,4}\b|\b\d{4,5}[-.\s]+\d{5,6}\b|\+?\b\d{10,14}\b|\b\d{3}[-.]\d{3}[-.]\d{4}\b|\(\d{3}\)\s*\d{3}[-.]\d{4}\b)/;
  const hasPhone = phoneRegex.test(safeExtractedText);
  if (!hasPhone) {
    suggestions.push({
      category: 'formatting',
      priority: 'medium',
      message: 'Add a contact phone number to the resume header.'
    });
  }

  // 3 & 4. Resume text length (word count)
  const trimmedText = safeExtractedText.trim();
  const words = trimmedText.length > 0 ? trimmedText.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;

  if (wordCount < 150) {
    suggestions.push({
      category: 'formatting',
      priority: 'medium',
      message:
        'Resume text appears too brief. Include enough relevant detail across your skills, experience, and projects.'
    });
  } else if (wordCount > 1200) {
    suggestions.push({
      category: 'formatting',
      priority: 'medium',
      message:
        'Resume text is quite long (over 1,200 words). Aim for a more concise resume highlighting your strongest achievements.'
    });
  }

  // 5 & 6. Project bullets analysis
  let hasLongProjectBullet = false;
  let hasTooManyProjectBullets = false;

  for (const project of safeProjects) {
    if (!project || typeof project !== 'object') continue;

    if (Array.isArray(project.description)) {
      if (project.description.length > 5) {
        hasTooManyProjectBullets = true;
      }

      for (const bullet of project.description) {
        if (typeof bullet === 'string') {
          const bulletWords = bullet.trim().split(/\s+/).filter(Boolean);
          if (bulletWords.length > 35) {
            hasLongProjectBullet = true;
          }
        }
      }
    }
  }

  // 5. Long project bullets (medium priority)
  if (hasLongProjectBullet) {
    suggestions.push({
      category: 'formatting',
      priority: 'medium',
      message:
        'Shorten long project bullet points (over 35 words) to make them more concise and scannable.'
    });
  }

  // 6. Too many bullets in a single project (low priority)
  if (hasTooManyProjectBullets) {
    suggestions.push({
      category: 'formatting',
      priority: 'low',
      message:
        'Limit each project to your strongest 3–5 bullet points for better readability.'
    });
  }

  // 7. Dense text / section readability (low priority)
  // If > 25 non-empty lines and fewer than 3 recognized headings
  if (nonEmptyLines.length > 25) {
    const recognizedHeadings = [
      { name: 'Summary', regex: /^(?:[#*•\-]\s*)?(?:professional\s+|executive\s+)?summary(?:\s*[:\-]|\s*$)/i },
      { name: 'Education', regex: /^(?:[#*•\-]\s*)?education(?:\s*[:\-]|\s*$)/i },
      { name: 'Skills', regex: /^(?:[#*•\-]\s*)?(?:technical\s+|key\s+|core\s+)?skills(?:\s*[:\-]|\s*$)/i },
      { name: 'Experience', regex: /^(?:[#*•\-]\s*)?(?:work\s+|professional\s+)?experience(?:\s*[:\-]|\s*$)/i },
      { name: 'Projects', regex: /^(?:[#*•\-]\s*)?(?:academic\s+|personal\s+|key\s+)?projects(?:\s*[:\-]|\s*$)/i },
      { name: 'Certifications', regex: /^(?:[#*•\-]\s*)?certifications(?:\s*[:\-]|\s*$)/i },
      { name: 'Certificates', regex: /^(?:[#*•\-]\s*)?certificates(?:\s*[:\-]|\s*$)/i },
      { name: 'Achievements', regex: /^(?:[#*•\-]\s*)?achievements(?:\s*[:\-]|\s*$)/i }
    ];

    let recognizedCount = 0;
    for (const heading of recognizedHeadings) {
      const found = nonEmptyLines.some(line => heading.regex.test(line));
      if (found) {
        recognizedCount += 1;
      }
    }

    if (recognizedCount < 3) {
      suggestions.push({
        category: 'formatting',
        priority: 'low',
        message:
          'Use clearer section headings and spacing so recruiters can scan the resume quickly.'
      });
    }
  }

  // 8. Bullet consistency (low priority)
  const usedBulletStyles = new Set();
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (trimmed.startsWith('•') || trimmed.startsWith('\u2022')) {
      usedBulletStyles.add('•');
    } else if (/^-(?:\s+|$)/.test(trimmed)) {
      usedBulletStyles.add('-');
    } else if (/^\*(?:\s+|$)/.test(trimmed)) {
      usedBulletStyles.add('*');
    }
  }

  if (usedBulletStyles.size > 1) {
    suggestions.push({
      category: 'formatting',
      priority: 'low',
      message: 'Use one consistent bullet style throughout the resume.'
    });
  }

  // 10. Avoid duplicate suggestions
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
  generateFormattingSuggestions
};
