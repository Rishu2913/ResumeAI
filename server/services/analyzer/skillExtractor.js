// Supported technical skills and their regex patterns / alias variations
const skillDefinitions = [
    // Programming Languages
    {
        name: 'C++',
        regex: /(?<![a-zA-Z0-9_])(?:c\+\+\d*|cpp)(?![a-zA-Z0-9_+#])/i
    },
    {
        name: 'Java',
        regex: /\bjava(?:\d+)?\b/i
    },
    {
        name: 'Python',
        regex: /\bpython(?:\d+)?\b/i
    },
    {
        name: 'C',
        regex: /(?<!grade\s+)(?<!section\s+)(?<!\()(?:(?<![a-zA-Z0-9_+#\-])c(?!\/o\b)(?!\)\s*\d{4})(?![a-zA-Z0-9_+#]))(?!\))/i
    },
    {
        name: 'JavaScript',
        regex: /\b(?:javascript|vanilla\s*js)\b/i
    },
    {
        name: 'TypeScript',
        regex: /\btypescript\b/i
    },

    // Frontend
    {
        name: 'HTML',
        regex: /\bhtml5?\b/i
    },
    {
        name: 'CSS',
        regex: /\bcss3?\b/i
    },
    {
        name: 'React',
        regex: /\breact(?:[.\-\s]?js)?\b/i
    },
    {
        name: 'Angular',
        regex: /\bangular(?:[.\-\s]?js)?\b/i
    },
    {
        name: 'Vue.js',
        regex: /\bvue(?:[.\-\s]?js)?\b/i
    },

    // Backend
    {
        name: 'Node.js',
        regex: /\bnode[.\-\s]?js\b/i
    },
    {
        name: 'Express.js',
        regex: /(?<!american\s+)\bexpress[.\-\s]?js\b|(?<!american\s+)\bexpress\b(?=[\s,/|–—]+(?:node|mongodb|react|sql|html|css|js|web|api|backend|rest))/i
    },
    {
        name: 'Django',
        regex: /\bdjango\b/i
    },
    {
        name: 'Flask',
        regex: /\bflask\b/i
    },
    {
        name: 'Spring Boot',
        regex: /\bspring[\s-]?(?:boot|framework|mvc)\b/i
    },

    // Databases
    {
        name: 'MongoDB',
        regex: /\bmongo(?:[\s-]?db)?\b/i
    },
    {
        name: 'MySQL',
        regex: /\bmy[\s-]?sql\b/i
    },
    {
        name: 'PostgreSQL',
        regex: /\b(?:postgres(?:ql)?|postgres[\s-]sql)\b/i
    },
    {
        name: 'SQL',
        regex: /\bsql\b/i
    },

    // Backend / API & Services
    {
        name: 'REST API',
        regex: /\b(?:rest(?:ful)?[\s-/]+apis?|restful)\b/i
    },
    {
        name: 'JWT',
        regex: /\b(?:jwt|json\s+web\s+tokens?)\b/i
    },
    {
        name: 'Socket.IO',
        regex: /\bsocket[.\-\s]?io\b/i
    },
    {
        name: 'Mongoose',
        regex: /\bmongoose\b/i
    },
    {
        name: 'Judge0',
        regex: /\bjudge[\s-]?0\b/i
    },

    // Tools
    {
        name: 'Git',
        regex: /(?<![a-zA-Z0-9_])git(?!\s*hub)(?![a-zA-Z0-9_])/i
    },
    {
        name: 'GitHub',
        regex: /\bgit[\s-]?hub\b/i
    },
    {
        name: 'Docker',
        regex: /\bdocker\b/i
    },
    {
        name: 'AWS',
        regex: /\b(?:aws|amazon\s+web\s+services)\b/i
    },

    // Core CS
    {
        name: 'Data Structures',
        regex: /\bdata\s+structures?\b/i
    },
    {
        name: 'Algorithms',
        regex: /\balgorithms?\b/i
    },
    {
        name: 'OOP',
        regex: /\b(?:oops?|object[\s-]oriented(?:\s+(?:programming|concepts?|design))?)\b/i
    },
    {
        name: 'DBMS',
        regex: /\b(?:dbms|database\s+management\s+systems?)\b/i
    },
    {
        name: 'Operating Systems',
        regex: /\boperating\s+systems?\b/i
    },
    {
        name: 'Computer Networks',
        regex: /\bcomputer\s+network(?:s|ing)?\b/i
    },

    // AI / ML
    {
        name: 'Machine Learning',
        regex: /\b(?:machine\s+learning|ai[\s/]+ml|ml[\s/]+ai)\b/i
    },
    {
        name: 'Deep Learning',
        regex: /\bdeep\s+learning\b/i
    },
    {
        name: 'TensorFlow',
        regex: /\btensor[\s-]?flow\b/i
    },
    {
        name: 'PyTorch',
        regex: /\bpytorch\b/i
    },
    {
        name: 'Scikit-learn',
        regex: /\b(?:scikit[\s-_]?learn|sklearn)\b/i
    },
    {
        name: 'Pandas',
        regex: /\bpandas\b/i
    },
    {
        name: 'NumPy',
        regex: /\bnumpy\b/i
    }
];

// List of all supported canonical skill names
const skillList = skillDefinitions.map((skill) => skill.name);

/**
 * Extracts canonical skills from input text using case-insensitive token boundary patterns.
 * Supports technology aliases and avoids naive substring false positives.
 *
 * @param {string} text - Raw extracted resume text
 * @returns {string[]} Array of unique canonical skill names detected
 */
const extractSkills = (text) => {
    if (!text || typeof text !== 'string') {
        return [];
    }

    const foundSkills = [];

    for (const { name, regex } of skillDefinitions) {
        if (regex.test(text)) {
            foundSkills.push(name);
        }
    }

    return [...new Set(foundSkills)];
};

module.exports = {
    extractSkills
};