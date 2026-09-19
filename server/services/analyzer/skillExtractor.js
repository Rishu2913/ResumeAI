const skillList = [
    // Programming Languages
    'C++',
    'Java',
    'Python',
    'C',
    'JavaScript',
    'TypeScript',

    // Frontend
    'HTML',
    'CSS',
    'React',
    'Angular',
    'Vue.js',

    // Backend
    'Node.js',
    'Express.js',
    'Django',
    'Flask',
    'Spring Boot',

    // Databases
    'MongoDB',
    'MySQL',
    'PostgreSQL',
    'SQL',

    // Tools
    'Git',
    'GitHub',
    'Docker',
    'AWS',

    // Core CS
    'Data Structures',
    'Algorithms',
    'OOP',
    'DBMS',
    'Operating Systems',
    'Computer Networks',

    // AI / ML
    'Machine Learning',
    'Deep Learning',
    'TensorFlow',
    'PyTorch',
    'Scikit-learn'
];

const extractSkills = (text) => {
    const normalizedText = text.toLowerCase();

    const foundSkills = skillList.filter((skill) => {
        return normalizedText.includes(skill.toLowerCase());
    });

    return foundSkills;
};

module.exports = {
    extractSkills
};