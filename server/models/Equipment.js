const mongoose = require('mongoose');

const equipmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Equipment name is required'],
      trim: true,
      unique: true
    },
    category: {
      type: String,
      required: true,
      enum: [
        'Glassware',
        'Heating & Support',
        'Measurement & Sensors',
        'Handling & Transfer',
        'Safety & Protection',
        'General Laboratory'
      ],
      default: 'Glassware'
    },
    purpose: {
      type: String,
      required: true
    },
    howUsed: {
      type: String,
      required: true
    },
    precautions: {
      type: String,
      required: true
    },
    model3DType: {
      type: String,
      required: true,
      default: 'beaker'
    },
    capacityOrSize: {
      type: String,
      default: '250 mL'
    },
    material: {
      type: String,
      default: 'Borosilicate Glass 3.3'
    },
    relatedExperiments: [
      {
        type: String
      }
    ],
    availableQuantity: {
      type: Number,
      default: 25
    },
    imageUrl: {
      type: String,
      default: ''
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Equipment', equipmentSchema);
