const mongoose = require('mongoose');
const Resume = require('../models/Resume');

const { extractTextFromPDF } = require('../services/resumeParser');
const { extractSkills } = require('../services/analyzer/skillExtractor');
const { extractEducation } = require('../services/analyzer/educationExtractor');
const { extractExperience } = require('../services/analyzer/experienceExtractor');
const { extractProjects } = require('../services/analyzer/projectExtractor');
const { analyzeMissingSkills } = require('../services/analyzer/missingSkillAnalyzer');
const { calculateATSScore } = require('../services/analyzer/atsScoreAnalyzer');
const { generateContentSuggestions } = require('../services/analyzer/contentSuggestionAnalyzer');
const { generateFormattingSuggestions } = require('../services/analyzer/formattingSuggestionAnalyzer');
const { generateGrammarSuggestions } = require('../services/analyzer/grammarSuggestionAnalyzer');

// Upload and save a new resume
const uploadResume = async (req, res) => {
  try {
    // Get target role from multipart/form-data
    const { targetRole = '' } = req.body;

    // Temporary debugging
    console.log('REQ BODY:', req.body);
    console.log('TARGET ROLE:', targetRole);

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

    // Analyze extracted resume text
    const skills = extractSkills(extractedText);
    const education = extractEducation(extractedText);
    const experience = extractExperience(extractedText);
    const projects = extractProjects(extractedText);
    const skillAnalysis = analyzeMissingSkills(skills, targetRole);
    const atsScore = calculateATSScore({
      skills,
      education,
      experience,
      projects,
      skillAnalysis,
      extractedText,
      targetRole
    });
    const contentSuggestions = generateContentSuggestions({
      skills,
      education,
      experience,
      projects,
      skillAnalysis,
      extractedText,
      targetRole
    });
    const formattingSuggestions = generateFormattingSuggestions({
      extractedText,
      skills,
      education,
      experience,
      projects
    });
    const grammarSuggestions = generateGrammarSuggestions({
      extractedText,
      projects
    });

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
      projects,
      targetRole,
      analysis: {
        skillAnalysis,
        atsScore,
        contentSuggestions,
        formattingSuggestions,
        grammarSuggestions
      }
    });

    // Save resume to MongoDB
    await resume.save();

    return res.status(201).json({
      success: true,
      message: 'Resume uploaded and analyzed successfully',
      resume,
      skillAnalysis,
      atsScore,
      contentSuggestions,
      formattingSuggestions,
      grammarSuggestions
    });
  } catch (error) {
    console.error('Resume processing error:', error);

    return res.status(500).json({
      success: false,
      message: 'Server error while processing resume'
    });
  }
};

// Get all resumes for the authenticated user (history list)
const getUserResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({ user: req.user.id })
      .select('-extractedText -filePath')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      resumes
    });
  } catch (error) {
    console.error('Error fetching user resumes:', error);

    return res.status(500).json({
      success: false,
      message: 'Server error while fetching resumes'
    });
  }
};

// Get a single resume by ID for the authenticated user
const getResumeById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    const resume = await Resume.findOne({
      _id: id,
      user: req.user.id
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    return res.status(200).json({
      success: true,
      resume
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    console.error('Error fetching resume by ID:', error);

    return res.status(500).json({
      success: false,
      message: 'Server error while fetching resume'
    });
  }
};

module.exports = {
  uploadResume,
  getUserResumes,
  getResumeById
};