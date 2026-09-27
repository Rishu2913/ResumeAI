const extractProjects = (text) => {
  const lines = text
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0);

  const projects = [];

  let insideProjectsSection = false;
  let currentProject = null;

  // Common month names help us identify project heading lines
  const monthPattern =
    /(january|february|march|april|may|june|july|august|september|october|november|december)/i;

  const stopSections = [
    'education',
    'skills',
    'experience',
    'work experience',
    'professional experience',
    'certificates',
    'certifications',
    'achievements'
  ];

  for (const line of lines) {
    const normalizedLine = line.toLowerCase();

    // Start Projects section
    if (
      normalizedLine === 'projects' ||
      normalizedLine === 'projects and work' ||
      normalizedLine === 'academic projects' ||
      normalizedLine === 'personal projects'
    ) {
      insideProjectsSection = true;
      continue;
    }

    // Stop when the next major resume section begins
    if (
      insideProjectsSection &&
      stopSections.includes(normalizedLine)
    ) {
      break;
    }

    if (!insideProjectsSection) {
      continue;
    }

    /*
      A project title in our current resume contains a month/date.

      Examples:
      EDUNA – Virtual Campus Platform August 2026 – September 2026

      Carbon Footprint Calculator
      (HTML, CSS, JavaScript)
      January 2026 – February 2026
    */
    const isProjectTitle =
      monthPattern.test(line) &&
      !line.startsWith('•') &&
      !line.startsWith('-') &&
      !line.startsWith('*');

    if (isProjectTitle) {
  if (currentProject) {
    projects.push(currentProject);
  }

  // Check if technologies are written inside parentheses
  // Example:
  // Carbon Footprint Calculator (HTML, CSS, JavaScript) January 2026
  const technologyMatch = line.match(/\(([^)]+)\)/);

  let technologies = [];

  if (technologyMatch) {
    technologies = technologyMatch[1]
      .split(',')
      .map(technology => technology.trim())
      .filter(technology => technology.length > 0);
  }

  currentProject = {
    name: line,
    technologies,
    description: []
  };

  continue;
}
    // Ignore anything before the first project title
    if (!currentProject) {
      continue;
    }

    // Separate technology line such as:
    // (React, Node.js, Express.js, MongoDB, Socket.IO)
    if (line.startsWith('(') && line.endsWith(')')) {
      const technologyText = line.slice(1, -1);

      currentProject.technologies = technologyText
        .split(',')
        .map(technology => technology.trim())
        .filter(technology => technology.length > 0);

      continue;
    }

    // New bullet point
    if (
      line.startsWith('•') ||
      line.startsWith('-') ||
      line.startsWith('*')
    ) {
      const description = line
        .replace(/^[•*-]\s*/, '')
        .trim();

      if (description) {
        currentProject.description.push(description);
      }

      continue;
    }

    /*
      PDF text extraction may split one bullet into several lines.

      Example:
      • Developed the coding backend ...
      management for the platform

      Join the second line to the previous description.
    */
    if (currentProject.description.length > 0) {
      const lastIndex = currentProject.description.length - 1;

      currentProject.description[lastIndex] += ` ${line}`;
    }
  }

  // Add final project
  if (currentProject) {
    projects.push(currentProject);
  }

  return projects;
};

module.exports = {
  extractProjects
};