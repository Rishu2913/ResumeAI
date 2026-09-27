const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    fileName: {
      type: String,
      required: true
    },
    fileType: {
      type: String,
      required: true
    },
    filePath: {
      type: String,
      required: true
    },
    extractedText: {
      type: String,
      default: ''
    },
    skills: {
      type: [String],
      default: []
    },
    education: {
      type: [String],
      default: []
    },
    experience: {
      type: [String],
      default: []
    },
    projects: {
  type: [
    {
      name: {
        type: String,
        default: ''
      },
      technologies: {
        type: [String],
        default: []
      },
      description: {
        type: [String],
        default: []
      }
    }
  ],
  default: []
},
    targetRole: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Resume', resumeSchema);
