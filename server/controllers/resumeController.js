const Resume = require('../models/Resume');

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

    // Create new resume document
    const resume = new Resume({
      user: req.user.id,
      fileName: req.file.originalname,
      fileType: req.file.mimetype,
      filePath: req.file.path
    });

    // Save to database
    await resume.save();

    return res.status(201).json({
      success: true,
      message: 'Resume uploaded successfully',
      resume
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while uploading resume'
    });
  }
};

module.exports = {
  uploadResume
};
