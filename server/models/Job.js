const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    company: {
      type: String,
      required: true,
      trim: true
    },
    location: {
      type: String,
      default: 'Remote / Hybrid',
      trim: true
    },
    description: {
      type: String,
      required: true
    },
    requiredSkills: {
      type: [String],
      required: true,
      default: []
    },
    preferredSkills: {
      type: [String],
      default: []
    },
    experienceLevel: {
      type: String,
      enum: ['Entry Level', 'Junior', 'Mid Level', 'Senior', 'Internship'],
      default: 'Entry Level'
    },
    employmentType: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Contract', 'Internship'],
      default: 'Full-time'
    },
    education: {
      type: String,
      default: 'Bachelor’s degree in Computer Science or related field'
    },
    source: {
      type: String,
      default: 'Internal / Demo'
    },
    applicationUrl: {
      type: String,
      default: ''
    },
    isDemo: {
      type: Boolean,
      default: true
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Job', jobSchema);
