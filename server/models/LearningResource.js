const mongoose = require('mongoose');

const learningResourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Resource title is required'],
      trim: true
    },
    resourceType: {
      type: String,
      enum: ['video', 'diagram', 'animation', 'note', 'document'],
      default: 'video'
    },
    category: {
      type: String,
      required: true,
      default: 'General Lab'
    },
    description: {
      type: String,
      default: ''
    },
    fileUrl: {
      type: String,
      required: true
    },
    thumbnailUrl: {
      type: String,
      default: ''
    },
    relatedExperiment: {
      type: String,
      default: ''
    },
    tags: [
      {
        type: String
      }
    ],
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    viewsCount: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('LearningResource', learningResourceSchema);
