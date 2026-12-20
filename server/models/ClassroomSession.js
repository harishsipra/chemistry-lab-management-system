const mongoose = require('mongoose');

const classroomSessionSchema = new mongoose.Schema(
  {
    sessionCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },
    title: {
      type: String,
      required: [true, 'Session title is required'],
      trim: true
    },
    description: {
      type: String,
      default: ''
    },
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    experimentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Experiment'
    },
    scheduledDate: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['scheduled', 'live', 'completed'],
      default: 'live'
    },
    instructions: {
      type: String,
      default: ''
    },
    participants: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User'
        },
        name: String,
        role: String,
        joinedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],
    announcements: [
      {
        text: String,
        timestamp: {
          type: Date,
          default: Date.now
        }
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model('ClassroomSession', classroomSessionSchema);
