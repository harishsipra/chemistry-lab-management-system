const mongoose = require('mongoose');

const experimentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide an experiment title'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters']
    },
    category: {
      type: String,
      required: [true, 'Please provide a category'],
      enum: [
        'Acid-Base Chemistry',
        'Physical Chemistry',
        'Inorganic Chemistry',
        'Analytical Chemistry',
        'Organic Chemistry',
        'Separation & Purification',
        'Chemical Kinetics'
      ],
      default: 'Acid-Base Chemistry'
    },
    objective: {
      type: String,
      required: true
    },
    theory: {
      type: String,
      required: true
    },
    requiredApparatus: [
      {
        type: String,
        trim: true
      }
    ],
    requiredChemicals: [
      {
        name: String,
        amount: String,
        formula: String
      }
    ],
    safetyPrecautions: [
      {
        type: String
      }
    ],
    steps: [
      {
        stepNumber: Number,
        title: String,
        instruction: String,
        actionType: {
          type: String,
          enum: ['add_chemical', 'pour', 'heat', 'measure_ph', 'stir', 'titrate', 'observe'],
          default: 'observe'
        },
        hint: String
      }
    ],
    expectedObservations: {
      type: String,
      required: true
    },
    resultAndConclusion: {
      type: String,
      required: true
    },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner'
    },
    durationMinutes: {
      type: Number,
      default: 30
    },
    imageUrl: {
      type: String,
      default: ''
    },
    videoUrl: {
      type: String,
      default: ''
    },
    labSimulationType: {
      type: String,
      enum: ['titration', 'ph_measurement', 'precipitation', 'heating_decomposition', 'solubility', 'crystallization', 'density', 'flame_test', 'calorimetry', 'redox_displacement', 'esterification'],
      default: 'titration'
    },
    initialLiquidColor: {
      type: String,
      default: '#38bdf8'
    },
    reactionLiquidColor: {
      type: String,
      default: '#f43f5e'
    },
    isPublished: {
      type: Boolean,
      default: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    bookmarks: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Experiment', experimentSchema);
