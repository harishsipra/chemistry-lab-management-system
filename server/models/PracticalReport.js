const mongoose = require('mongoose');

const practicalReportSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    experimentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Experiment',
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    aim: {
      type: String,
      required: true
    },
    apparatus: {
      type: String,
      default: ''
    },
    chemicals: {
      type: String,
      default: ''
    },
    procedure: {
      type: String,
      default: ''
    },
    observations: {
      type: String,
      default: ''
    },
    calculations: {
      type: String,
      default: ''
    },
    result: {
      type: String,
      default: ''
    },
    conclusion: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['draft', 'submitted', 'reviewed'],
      default: 'draft'
    },
    marksObtained: {
      type: Number,
      default: null
    },
    maxMarks: {
      type: Number,
      default: 20
    },
    teacherFeedback: {
      type: String,
      default: ''
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    submittedAt: {
      type: Date,
      default: null
    },
    reviewedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('PracticalReport', practicalReportSchema);
