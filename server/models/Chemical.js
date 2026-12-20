const mongoose = require('mongoose');

const chemicalSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Chemical name is required'],
      trim: true,
      unique: true
    },
    formula: {
      type: String,
      required: [true, 'Chemical formula is required'],
      trim: true
    },
    commonName: {
      type: String,
      trim: true,
      default: ''
    },
    casNumber: {
      type: String,
      trim: true,
      default: 'N/A'
    },
    category: {
      type: String,
      required: true,
      enum: [
        'Acid',
        'Base',
        'Salt',
        'Indicator',
        'Organic Solvent',
        'Inorganic Reagent',
        'Buffer Solution',
        'Oxidizing Agent'
      ],
      default: 'Inorganic Reagent'
    },
    physicalState: {
      type: String,
      enum: ['Solid', 'Liquid', 'Gas', 'Aqueous Solution', 'Powder', 'Crystalline'],
      default: 'Liquid'
    },
    color: {
      type: String,
      default: 'Colorless'
    },
    density: {
      type: String,
      default: '1.0 g/cm³'
    },
    molecularWeight: {
      type: String,
      default: ''
    },
    hazardSymbols: [
      {
        type: String,
        enum: ['Corrosive', 'Flammable', 'Toxic', 'Irritant', 'Oxidizer', 'Health Hazard', 'Non-Hazardous']
      }
    ],
    hazardLevel: {
      type: String,
      enum: ['Low', 'Moderate', 'High', 'Severe'],
      default: 'Low'
    },
    storageGuidance: {
      type: String,
      required: true
    },
    firstAidGuidance: {
      eyes: String,
      skin: String,
      inhalation: String,
      ingestion: String
    },
    sdsLink: {
      type: String,
      default: ''
    },
    associatedExperiments: [
      {
        type: String
      }
    ],
    stockQuantity: {
      type: String,
      default: '500 mL'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Chemical', chemicalSchema);
