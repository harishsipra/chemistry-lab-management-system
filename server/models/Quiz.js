const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Quiz title is required'],
      trim: true
    },
    description: {
      type: String,
      default: ''
    },
    experimentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Experiment'
    },
    category: {
      type: String,
      default: 'General Chemistry'
    },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Hard', 'Advanced', 'Olympiad'],
      default: 'Hard'
    },
    durationMinutes: {
      type: Number,
      default: 15
    },
    passingScorePercent: {
      type: Number,
      default: 60
    },
    questions: [
      {
        questionText: {
          type: String,
          required: true
        },
        options: [
          {
            type: String,
            required: true
          }
        ],
        correctOptionIndex: {
          type: Number,
          required: true,
          select: false // Only selected when grading on backend or editing by teacher/admin
        },
        explanation: {
          type: String,
          default: ''
        },
        points: {
          type: Number,
          default: 1
        }
      }
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Quiz', quizSchema);
