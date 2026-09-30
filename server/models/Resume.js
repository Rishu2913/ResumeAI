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
    },
    analysis: {
      skillAnalysis: {
        requiredSkills: {
          type: [String],
          default: []
        },
        matchedSkills: {
          type: [String],
          default: []
        },
        missingSkills: {
          type: [String],
          default: []
        }
      },
      atsScore: {
        totalScore: {
          type: Number,
          default: 0
        },
        breakdown: {
          skillMatch: {
            type: Number,
            default: 0
          },
          education: {
            type: Number,
            default: 0
          },
          projects: {
            type: Number,
            default: 0
          },
          experience: {
            type: Number,
            default: 0
          },
          essentialContent: {
            type: Number,
            default: 0
          },
          completeness: {
            type: Number,
            default: 0
          }
        }
      },
      contentSuggestions: {
        type: [mongoose.Schema.Types.Mixed],
        default: []
      },
      formattingSuggestions: {
        type: [mongoose.Schema.Types.Mixed],
        default: []
      },
      grammarSuggestions: {
        type: [mongoose.Schema.Types.Mixed],
        default: []
      }
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Resume', resumeSchema);
