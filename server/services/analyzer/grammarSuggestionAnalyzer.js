/**
 * ResumeAI Grammar Suggestion Analyzer (Rules-based V1)
 *
 * Provides lightweight rule-based grammar, style, and readability checks on
 * extracted resume text and project descriptions.
 *
 * NOTE: This is a lightweight rules-based V1 analyzer designed to catch common
 * typographical, structural, and stylistic issues. It does not perform complete
 * professional grammar correction and does not rely on external APIs or libraries.
 */

/**
 * Generates rule-based grammar and readability suggestions for a resume.
 *
 * @param {Object} [params={}]
 * @param {string} [params.extractedText=''] - Full extracted text from resume
 * @param {Array<Object>} [params.projects=[]] - Extracted project objects
 * @returns {Array<{ category: 'grammar', priority: 'high' | 'medium' | 'low', message: string }>} Array of suggestion objects
 */
const generateGrammarSuggestions = (params = {}) => {
  const suggestions = [];

  // Defensive input handling for null, undefined, or non-object params
  const safeParams = params && typeof params === 'object' ? params : {};
  const {
    extractedText = '',
    projects = []
  } = safeParams;

  const safeExtractedText = typeof extractedText === 'string' ? extractedText : '';
  const rawProjects = Array.isArray(projects) ? projects : [];

  // 1. Repeated consecutive words (medium priority)
  // Detects patterns like "the the", "and and", "to to" (case-insensitive)
  // Lookahead prevents false positives like "C C++" or "C C#"
  const repeatedWordsRegex = /\b([a-zA-Z]+)\s+\1\b(?![+#])/i;
  if (repeatedWordsRegex.test(safeExtractedText)) {
    suggestions.push({
      category: 'grammar',
      priority: 'medium',
      message: 'Remove repeated consecutive words to improve readability.'
    });
  }

  // 2. Very long sentences (medium priority)
  // Split extractedText into approximate sentences using ., !, ?
  if (safeExtractedText.trim().length > 0) {
    const rawSentences = safeExtractedText.split(/[.!?]+/);
    let hasVeryLongSentence = false;

    for (const rawSentence of rawSentences) {
      const words = rawSentence.trim().split(/\s+/).filter(Boolean);
      if (words.length > 40) {
        hasVeryLongSentence = true;
        break;
      }
    }

    if (hasVeryLongSentence) {
      suggestions.push({
        category: 'grammar',
        priority: 'medium',
        message: 'Shorten sentences containing more than 40 words to improve readability and clarity.'
      });
    }
  }

  // 3. Excessive punctuation (low priority)
  // Detects repeated patterns like !!, ??, ,,, ...
  // Normal abbreviations like Node.js or single punctuation marks are not flagged
  const excessivePunctuationRegex = /(?:!{2,}|\?{2,}|,{2,}|\.{3,}|\u2026)/;
  if (excessivePunctuationRegex.test(safeExtractedText)) {
    suggestions.push({
      category: 'grammar',
      priority: 'low',
      message: 'Avoid excessive or repeated punctuation (such as "...", "!!", or multiple commas) to maintain a clean, professional tone.'
    });
  }

  // Collect and validate all project bullets defensively
  const validBullets = [];
  for (const project of rawProjects) {
    if (!project || typeof project !== 'object') continue;
    if (!Array.isArray(project.description)) continue;

    for (const item of project.description) {
      if (typeof item === 'string') {
        const cleanBullet = item.replace(/^[•*\-\s"']+/u, '').trim();
        if (cleanBullet.length > 0) {
          validBullets.push(cleanBullet);
        }
      }
    }
  }

  let hasLowercaseBullet = false;
  let hasWeakOpening = false;
  let hasShortBullet = false;
  let hasLongBullet = false;
  let bulletsWithPunctuationCount = 0;

  const weakOpeningRegex =
    /^(worked on|helped with|helped to|responsible for|was responsible for|participated in|assisted with)\b/i;

  for (const bullet of validBullets) {
    // 4. Project bullet capitalization check
    if (/^[a-z]/.test(bullet)) {
      hasLowercaseBullet = true;
    }

    // 5. Weak project bullet openings check
    if (weakOpeningRegex.test(bullet)) {
      hasWeakOpening = true;
    }

    const words = bullet.split(/\s+/).filter(Boolean);

    // 6. Very short project bullets (< 5 words)
    if (words.length < 5) {
      hasShortBullet = true;
    }

    // 7. Very long project bullets (> 35 words)
    if (words.length > 35) {
      hasLongBullet = true;
    }

    // 8. Ending punctuation tracking
    if (/[.!?;\-–—:]$/.test(bullet)) {
      bulletsWithPunctuationCount += 1;
    }
  }

  // 4. Project bullet capitalization (low priority)
  if (hasLowercaseBullet) {
    suggestions.push({
      category: 'grammar',
      priority: 'low',
      message: 'Start project bullet points with a capital letter for consistency.'
    });
  }

  // 5. Weak project bullet openings (medium priority)
  if (hasWeakOpening) {
    suggestions.push({
      category: 'grammar',
      priority: 'medium',
      message:
        'Begin project bullet points with strong action verbs (such as Built, Developed, Implemented, Designed, Integrated, Optimized) instead of passive openings like "Worked on" or "Responsible for".'
    });
  }

  // 6. Very short project bullets (low priority)
  if (hasShortBullet) {
    suggestions.push({
      category: 'grammar',
      priority: 'low',
      message:
        'Expand very short project bullet points (fewer than 5 words) to be more descriptive and highlight your specific impact.'
    });
  }

  // 7. Very long project bullets (medium priority)
  if (hasLongBullet) {
    suggestions.push({
      category: 'grammar',
      priority: 'medium',
      message:
        'Shorten long project bullet points (more than 35 words) to make them clearer and more concise.'
    });
  }

  // 8. Missing ending punctuation across multiple bullets (low priority)
  // If multiple bullets are present and none of them end with punctuation
  if (validBullets.length >= 2 && bulletsWithPunctuationCount === 0) {
    suggestions.push({
      category: 'grammar',
      priority: 'low',
      message: 'Use consistent ending punctuation across project bullet points.'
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
  generateGrammarSuggestions
};
