const Resume = require('../models/Resume');

const { extractTextFromPDF } = require('../services/resumeParser');

const { extractSkills } = require('../services/analyzer/skillExtractor');

const { extractEducation } = require('../services/analyzer/educationExtractor');

const { extractExperience } = require('../services/analyzer/experienceExtractor');

const { extractProjects } = require('../services/analyzer/projectExtractor');
// Upload and save a new resume
const uploadResume = async (req, res) => {
  try {
    // Check if file is uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a resume file'
      });
    }

    let extractedText = '';

    // Extract text from PDF
    if (req.file.mimetype === 'application/pdf') {
      extractedText = await extractTextFromPDF(req.file.path);
    }
    const skills = extractSkills(extractedText);

    const education = extractEducation(extractedText);

    const experience = extractExperience(extractedText);

    const projects = extractProjects(extractedText);
    // Create new resume document
    const resume = new Resume({
      user: req.user.id,
      fileName: req.file.originalname,
      fileType: req.file.mimetype,
      filePath: req.file.path,
      extractedText,
      skills,
      education,
      experience,
      projects
    });
    // Save to database
    await resume.save();

    return res.status(201).json({
      success: true,
      message: 'Resume uploaded and text extracted successfully',
      resume
    });
  } catch (error) {
    console.error('Resume processing error:', error);

    return res.status(500).json({
      success: false,
      message: 'Server error while processing resume'
    });
  }
};

module.exports = {
  uploadResume
};
