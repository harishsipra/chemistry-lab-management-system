import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useSearchParams, useOutletContext } from 'react-router-dom';
import {
  FlaskConical,
  RotateCcw,
  Flame,
  Droplets,
  Thermometer,
  Sparkles,
  Info,
  ArrowLeft,
  Atom,
  AlertTriangle,
  Wrench,
  Search,
  ClipboardList,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  BookOpen,
  X,
  Volume2,
  VolumeX,
  Compass,
  RotateCw,
  Zap,
  PanelLeftClose,
  PanelLeftOpen,
  Scale,
  Check,
  Plus,
  Maximize2,
  Minimize2,
  Eye,
  Sliders,
  FileText,
  ShieldAlert,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import Lab3DScene from '../components/lab3d/Lab3DScene';
import Modal from '../components/Modal';
import PeriodicTableModal from '../components/PeriodicTableModal';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import sounds from '../utils/soundEffects';

// ─── 16 Comprehensive Chemical Reaction Recipes ──────────────────────────────
const FEATURED_REACTIONS = [
  {
    id: 'blood_red',
    title: '🩸 Blood-Red Complex',
    subtitle: 'Fe³⁺ + SCN⁻ ⇌ [Fe(SCN)]²⁺',
    chemicals: ['fe_chloride', 'kscn'],
    color: '#991b1b',
    ph: 2.1,
    temp: 26.0,
    equation: 'FeCl₃(aq) + 3KSCN(aq) ⇌ [Fe(SCN)]²⁺(aq) + 2Cl⁻(aq) + 3K⁺(aq)',
    netIonic: 'Fe³⁺(aq) + SCN⁻(aq) ⇌ [Fe(SCN)]²⁺(aq)',
    spectatorIons: ['K⁺', 'Cl⁻'],
    reactionType: 'Complexation',
    enthalpy: '-6.5 kJ/mol (Exothermic Coordination)',
    chemistryLaw: 'Complex Formation Constant (Kf = 890)',
    safetyStatus: 'Compliant',
    observation: 'Instant formation of vivid blood-red thiocyanate complex. High formation constant Kf = 890.',
    sound: 'reaction',
    confettiColors: ['#991b1b', '#ef4444', '#b91c1c']
  },
  {
    id: 'golden_rain',
    title: '✨ Golden Rain (PbI₂)',
    subtitle: 'Pb²⁺ + 2I⁻ → PbI₂↓ (Gold)',
    chemicals: ['lead_nitrate', 'potassium_iodide'],
    color: '#eab308',
    isGoldenRain: true,
    precipitateType: 'golden',
    ph: 5.5,
    temp: 25.0,
    equation: 'Pb(NO₃)₂(aq) + 2KI(aq) → PbI₂(s)↓ + 2KNO₃(aq)',
    netIonic: 'Pb²⁺(aq) + 2I⁻(aq) → PbI₂(s)↓',
    spectatorIons: ['K⁺', 'NO₃⁻'],
    reactionType: 'Precipitation',
    enthalpy: '-62.8 kJ/mol (Exothermic Precipitation)',
    chemistryLaw: 'Solubility Product Constant (Ksp = 9.8×10⁻⁹)',
    safetyStatus: 'Compliant',
    observation: 'Dense glittering golden-yellow crystalline spangles precipitate and flutter in solution (Ksp = 9.8×10⁻⁹).',
    sound: 'reaction',
    confettiColors: ['#eab308', '#facc15', '#fde047']
  },
  {
    id: 'neutralization',
    title: '🌸 Acid-Base Titration',
    subtitle: 'HCl + NaOH + Ind. → Pink (pH 8.2)',
    chemicals: ['hcl', 'phenolphthalein', 'naoh'],
    color: '#ec4899',
    ph: 8.24,
    temp: 27.5,
    equation: 'HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)',
    netIonic: 'H⁺(aq) + OH⁻(aq) → H₂O(l)',
    spectatorIons: ['Na⁺', 'Cl⁻'],
    reactionType: 'Acid-Base Neutralization',
    enthalpy: '-57.3 kJ/mol (Standard Heat of Neutralization)',
    chemistryLaw: 'Bronsted-Lowry Stoichiometric Neutrality',
    safetyStatus: 'Compliant',
    observation: 'Equivalence point reached! Phenolphthalein turns from clear to vivid pink at stoichiometric neutrality.',
    sound: 'reaction',
    confettiColors: ['#ec4899', '#f43f5e', '#a855f7']
  },
  {
    id: 'tetraammine_copper',
    title: '🔷 Royal Blue Complex',
    subtitle: 'Cu²⁺ + 4NH₃ → [Cu(NH₃)₄]²⁺',
    chemicals: ['cu_sulfate', 'ammonia'],
    color: '#1e3a8a',
    ph: 10.5,
    temp: 26.2,
    equation: 'CuSO₄(aq) + 4NH₃(aq) + 2H₂O(l) ⇌ [Cu(NH₃)₄(H₂O)₂]²⁺(aq) + SO₄²⁻(aq)',
    netIonic: 'Cu²⁺(aq) + 4NH₃(aq) ⇌ [Cu(NH₃)₄]²⁺(aq)',
    spectatorIons: ['SO₄²⁻'],
    reactionType: 'Complexation',
    enthalpy: '-86.0 kJ/mol (Ligand Displacement)',
    chemistryLaw: 'Spectrochemical Series & Jahn-Teller Coordination Splitting',
    safetyStatus: 'Compliant',
    observation: 'Deep royal-blue tetraamminecopper(II) complex formed as ammonia displaces aqua ligands.',
    sound: 'reaction',
    confettiColors: ['#1e3a8a', '#2563eb', '#38bdf8']
  },
  {
    id: 'cu_hydroxide',
    title: '🔹 Azure Copper Hydroxide',
    subtitle: 'Cu²⁺ + 2OH⁻ → Cu(OH)₂↓',
    chemicals: ['cu_sulfate', 'naoh'],
    color: '#38bdf8',
    precipitateType: 'azure',
    ph: 11.8,
    temp: 25.0,
    equation: 'CuSO₄(aq) + 2NaOH(aq) → Cu(OH)₂(s)↓ + Na₂SO₄(aq)',
    netIonic: 'Cu²⁺(aq) + 2OH⁻(aq) → Cu(OH)₂(s)↓',
    spectatorIons: ['Na⁺', 'SO₄²⁻'],
    reactionType: 'Precipitation',
    enthalpy: '-54.1 kJ/mol',
    chemistryLaw: 'Solubility Product Constant (Ksp = 2.2×10⁻²⁰)',
    safetyStatus: 'Compliant',
    observation: 'Pale azure gelatinous precipitate of copper(II) hydroxide forms instantly.',
    sound: 'reaction'
  },
  {
    id: 'iron_rust',
    title: '🧱 Ferric Hydroxide Rust',
    subtitle: 'Fe³⁺ + 3OH⁻ → Fe(OH)₃↓',
    chemicals: ['fe_chloride', 'naoh'],
    color: '#9a3412',
    precipitateType: 'brown',
    ph: 11.5,
    temp: 25.0,
    equation: 'FeCl₃(aq) + 3NaOH(aq) → Fe(OH)₃(s)↓ + 3NaCl(aq)',
    netIonic: 'Fe³⁺(aq) + 3OH⁻(aq) → Fe(OH)₃(s)↓',
    spectatorIons: ['Na⁺', 'Cl⁻'],
    reactionType: 'Precipitation',
    enthalpy: '-78.2 kJ/mol',
    chemistryLaw: 'Extreme Insoluble Hydroxide Rule (Ksp = 2.8×10⁻³⁹)',
    safetyStatus: 'Compliant',
    observation: 'Heavy reddish-brown flocculent gelatinous precipitate of iron(III) hydroxide forms.',
    sound: 'reaction'
  },
  {
    id: 'o2_catalyst',
    title: '💨 Oxygen Gas Plume',
    subtitle: '2H₂O₂ + MnO₂ → 2H₂O + O₂↑',
    chemicals: ['h2o2', 'mno2'],
    color: '#e0f2fe',
    isBubbling: true,
    isSteaming: true,
    ph: 6.8,
    temp: 45.0,
    equation: '2H₂O₂(aq) → 2H₂O(l) + O₂↑(g) [Catalyst: MnO₂]',
    netIonic: '2H₂O₂(aq) → 2H₂O(l) + O₂(g)↑',
    spectatorIons: ['MnO₂(s) catalyst unconsumed'],
    reactionType: 'Gas Evolution / Catalysis',
    enthalpy: '-98.2 kJ/mol (Exothermic Decomposition)',
    chemistryLaw: 'Heterogeneous Catalytic Reaction Kinetics',
    safetyStatus: 'Compliant',
    observation: 'Vigorous bubbling and steamy plume of pure oxygen gas catalyzed by manganese dioxide.',
    sound: 'bubble'
  },
  {
    id: 'co2_fizz',
    title: '🫧 CO₂ Effervescence',
    subtitle: 'Na₂CO₃ + 2HCl → CO₂↑ + H₂O',
    chemicals: ['sodium_carbonate', 'hcl'],
    color: '#38bdf8',
    isBubbling: true,
    ph: 3.5,
    temp: 28.5,
    equation: 'Na₂CO₃(aq) + 2HCl(aq) → 2NaCl(aq) + H₂O(l) + CO₂↑(g)',
    netIonic: 'CO₃²⁻(aq) + 2H⁺(aq) → H₂O(l) + CO₂(g)↑',
    spectatorIons: ['Na⁺', 'Cl⁻'],
    reactionType: 'Gas Evolution / Acid-Base',
    enthalpy: '-28.4 kJ/mol',
    chemistryLaw: 'Le Chatelier: Gas Departure Irreversibly Drives Reaction Forward',
    safetyStatus: 'Compliant',
    observation: 'Rapid vigorous bubbling and foaming as carbon dioxide gas evolves from solution.',
    sound: 'bubble'
  },
  {
    id: 'h2_gas',
    title: '💨 Hydrogen Evolution',
    subtitle: 'Zn + 2HCl → Zn²⁺ + H₂↑ + Heat',
    chemicals: ['zinc', 'hcl'],
    color: '#06b6d4',
    isBubbling: true,
    ph: 1.8,
    temp: 37.5,
    equation: 'Zn(s) + 2HCl(aq) → ZnCl₂(aq) + H₂↑(g) + Heat',
    netIonic: 'Zn(s) + 2H⁺(aq) → Zn²⁺(aq) + H₂(g)↑',
    spectatorIons: ['Cl⁻'],
    reactionType: 'Gas Evolution / Single Replacement',
    enthalpy: '-153.9 kJ/mol (Exothermic Surge)',
    chemistryLaw: 'Electrochemical Activity Series (Zn E° = -0.76 V)',
    safetyStatus: 'Compliant',
    observation: 'Exothermic metal displacement! Vigorous H₂ bubbles effervesce with a +12.5 °C temperature surge.',
    sound: 'bubble'
  },
  {
    id: 'cobalt_equilibrium',
    title: '🔥 Cobalt Le Chatelier',
    subtitle: 'Pink ⇌ Royal Blue (Heat Shift)',
    chemicals: ['co_chloride'],
    color: '#1e40af',
    burnerLit: true,
    temp: 85.0,
    equation: '[Co(H₂O)₆]²⁺(pink) + 4Cl⁻ + Heat ⇌ [CoCl₄]²⁻(blue) + 6H₂O',
    netIonic: '[Co(H₂O)₆]²⁺ + 4Cl⁻ + Heat ⇌ [CoCl₄]²⁻ + 6H₂O',
    spectatorIons: ['None'],
    reactionType: 'Equilibrium / Complexation',
    enthalpy: '+50.0 kJ/mol (Endothermic Heat Shift)',
    chemistryLaw: "Le Chatelier's Principle: Thermal Equilibrium Shift",
    safetyStatus: 'Compliant',
    observation: 'Heating endothermically drives equilibrium toward tetrahedral royal-blue tetrachlorocobaltate.',
    sound: 'flame'
  },
  {
    id: 'permanganate_redox',
    title: '🟣 KMnO₄ Decolorization',
    subtitle: 'MnO₄⁻ (Purple) → Mn²⁺ (Clear)',
    chemicals: ['kmno4', 'h2so4', 'pure_water'],
    color: '#fdf2f8',
    ph: 1.2,
    temp: 29.0,
    equation: '2KMnO₄ + 3H₂SO₄ + 5H₂O₂ → 2MnSO₄ + K₂SO₄ + 8H₂O + 5O₂↑',
    netIonic: '2MnO₄⁻ + 6H⁺ + 5H₂O₂ → 2Mn²⁺ + 8H₂O + 5O₂↑',
    spectatorIons: ['K⁺', 'SO₄²⁻'],
    reactionType: 'Redox',
    enthalpy: '-625.0 kJ/mol (E° = +1.51 V)',
    chemistryLaw: 'Nernst Standard Reduction Potential',
    safetyStatus: 'Compliant',
    observation: 'Powerful redox reaction! Deep imperial purple permanganate reduces to nearly colorless Mn²⁺ ions.',
    sound: 'reaction'
  },
  {
    id: 'dichromate_reduction',
    title: '🟢 Dichromate Redox to Cr³⁺',
    subtitle: 'Cr₂O₇²⁻ (Orange) → Cr³⁺ (Green)',
    chemicals: ['k2cr2o7', 'ethanol', 'hcl'],
    color: '#16a34a',
    ph: 2.0,
    temp: 31.0,
    equation: 'K₂Cr₂O₇ + 3C₂H₅OH + 8HCl → 2CrCl₃ + 3CH₃CHO + 2KCl + 7H₂O',
    netIonic: 'Cr₂O₇²⁻ + 3C₂H₅OH + 8H⁺ → 2Cr³⁺ + 3CH₃CHO + 7H₂O',
    spectatorIons: ['K⁺', 'Cl⁻'],
    reactionType: 'Redox',
    enthalpy: '-480.0 kJ/mol (E° = +1.33 V)',
    chemistryLaw: 'Hexavalent Chromium Reduction & Alcohol Oxidation',
    safetyStatus: 'Compliant',
    observation: 'Bright orange dichromate reduced to emerald green chromium(III) ions.',
    sound: 'reaction'
  },
  {
    id: 'nickel_complex',
    title: '💜 Hexaamminenickel Complex',
    subtitle: 'Ni²⁺ + 6NH₃ ⇌ [Ni(NH₃)₆]²⁺',
    chemicals: ['nickel_sulfate', 'ammonia'],
    color: '#7c3aed',
    ph: 10.2,
    temp: 26.0,
    equation: 'NiSO₄(aq) + 6NH₃(aq) ⇌ [Ni(NH₃)₆]²⁺(aq) + SO₄²⁻(aq)',
    netIonic: 'Ni²⁺(aq) + 6NH₃(aq) ⇌ [Ni(NH₃)₆]²⁺(aq)',
    spectatorIons: ['SO₄²⁻'],
    reactionType: 'Complexation',
    enthalpy: '-90.0 kJ/mol',
    chemistryLaw: 'Octahedral Ligand Field Splitting (Kf = 1.0×10⁹)',
    safetyStatus: 'Compliant',
    observation: 'Green nickel solution turns to a rich violet-blue octahedral hexaammine complex.',
    sound: 'reaction'
  },
  {
    id: 'barium_sulfate',
    title: '⬜ Barium Sulfate Ppt',
    subtitle: 'Ba²⁺ + SO₄²⁻ → BaSO₄↓',
    chemicals: ['barium_chloride', 'h2so4'],
    color: '#f1f5f9',
    precipitateType: 'white',
    ph: 1.5,
    temp: 25.0,
    equation: 'BaCl₂(aq) + H₂SO₄(aq) → BaSO₄(s)↓ + 2HCl(aq)',
    netIonic: 'Ba²⁺(aq) + SO₄²⁻(aq) → BaSO₄(s)↓',
    spectatorIons: ['Cl⁻', 'H⁺'],
    reactionType: 'Precipitation',
    enthalpy: '-24.5 kJ/mol',
    chemistryLaw: 'Barium Sulfate Ksp = 1.1×10⁻¹⁰ (Insoluble in Mineral Acid)',
    safetyStatus: 'Compliant',
    observation: 'Heavy dense white precipitate forms instantly. Highly insoluble even in mineral acids.',
    sound: 'reaction'
  },
  {
    id: 'silver_chloride',
    title: '🪙 Silver Chloride Curd',
    subtitle: 'Ag⁺ + Cl⁻ → AgCl↓ (Curdy White)',
    chemicals: ['silver_nitrate', 'hcl'],
    color: '#f8fafc',
    precipitateType: 'white',
    ph: 1.4,
    temp: 25.0,
    equation: 'AgNO₃(aq) + HCl(aq) → AgCl(s)↓ + HNO₃(aq)',
    netIonic: 'Ag⁺(aq) + Cl⁻(aq) → AgCl(s)↓',
    spectatorIons: ['NO₃⁻', 'H⁺'],
    reactionType: 'Precipitation',
    enthalpy: '-65.5 kJ/mol',
    chemistryLaw: 'Silver Halide Solubility (Ksp = 1.8×10⁻¹⁰)',
    safetyStatus: 'Compliant',
    observation: 'Photolytic curdy white precipitate of silver chloride precipitates immediately.',
    sound: 'reaction'
  },
  {
    id: 'safety_water_in_acid',
    title: '⚠️ Safety Violation: Water in Acid',
    subtitle: 'H₂SO₄(conc) + H₂O → Caustic Spatter',
    chemicals: ['h2so4', 'pure_water'],
    color: '#fef08a',
    isBubbling: true,
    isSteaming: true,
    ph: 0.8,
    temp: 58.0,
    equation: 'H₂SO₄(conc) + H₂O(l) → H₃O⁺ + HSO₄⁻ (Spatter)',
    netIonic: 'H₂SO₄ + H₂O → H₃O⁺ + HSO₄⁻',
    spectatorIons: ['None'],
    reactionType: 'Safety Hazard',
    enthalpy: '-88.0 kJ/mol (Flash Hydration)',
    chemistryLaw: 'ACS / OSHA Lab Safety Rule: Always Add Acid (AAA)',
    safetyStatus: 'Hazard Violation',
    observation: 'VIOLATION DEMO: Pouring water into concentrated acid causes violent boiling and acid splattering!',
    sound: 'sizzle'
  }
];

// ─── Reagent Catalogue (28+ Analytical Grade Lab Chemicals) ─────────────────
const REAGENT_GROUPS = [
  {
    label: 'Mineral Acids & Alkalis',
    color: '#ef4444',
    icon: '⚗️',
    reagents: [
      { key: 'hcl',           label: 'HCl',            full: '0.1M Hydrochloric Acid',      formula: 'HCl',     color: '#ef4444', molarMass: '36.46 g/mol', hazardLevel: 'High', hazardSymbols: ['Corrosive'], emoji: '🔴' },
      { key: 'hno3',          label: 'HNO₃',           full: '1.0M Nitric Acid',            formula: 'HNO₃',    color: '#f59e0b', molarMass: '63.01 g/mol', hazardLevel: 'Severe', hazardSymbols: ['Corrosive', 'Oxidizer'], emoji: '🟡' },
      { key: 'h2so4',         label: 'H₂SO₄',          full: 'Concentrated Sulfuric Acid',   formula: 'H₂SO₄',   color: '#dc2626', molarMass: '98.08 g/mol', hazardLevel: 'Severe', hazardSymbols: ['Corrosive', 'Health Hazard'], emoji: '🟤' },
      { key: 'naoh',          label: 'NaOH',           full: '0.1M Sodium Hydroxide',        formula: 'NaOH',    color: '#3b82f6', molarMass: '40.00 g/mol', hazardLevel: 'High', hazardSymbols: ['Corrosive'], emoji: '🔵' },
      { key: 'ammonia',       label: 'NH₄OH',          full: 'Ammonium Hydroxide (Ammonia)', formula: 'NH₄OH',   color: '#06b6d4', molarMass: '35.05 g/mol', hazardLevel: 'Moderate', hazardSymbols: ['Corrosive'], emoji: '🟡' },
      { key: 'acetic_acid',   label: 'CH₃COOH',        full: 'Glacial Acetic Acid (Vinegar)', formula: 'CH₃COOH', color: '#10b981', molarMass: '60.05 g/mol', hazardLevel: 'Moderate', hazardSymbols: ['Corrosive', 'Flammable'], emoji: '🍾' },
    ]
  },
  {
    label: 'pH Indicators',
    color: '#8b5cf6',
    icon: '🌡️',
    reagents: [
      { key: 'phenolphthalein', label: 'Phenolphthalein', full: 'Phenolphthalein Indicator',  formula: 'C₂₀H₁₄O₄', color: '#ec4899', isIndicator: true, molarMass: '318.32 g/mol', hazardLevel: 'Low', hazardSymbols: ['Health Hazard'], emoji: '🌸' },
      { key: 'methyl_orange',   label: 'Methyl Orange',   full: 'Methyl Orange Indicator',    formula: 'C₁₄H₁₄N₃NaO₃S', color: '#f97316', isIndicator: true, molarMass: '327.33 g/mol', hazardLevel: 'Low', hazardSymbols: ['Toxic'], emoji: '🍊' },
      { key: 'btb',             label: 'BTB',              full: 'Bromothymol Blue Indicator', formula: 'C₂₇H₂₈Br₂O₅S', color: '#0284c7', isIndicator: true, molarMass: '624.38 g/mol', hazardLevel: 'Low', hazardSymbols: ['Safe'], emoji: '🔷' },
      { key: 'litmus',          label: 'Litmus',           full: 'Litmus Solution Indicator',  formula: 'C₉H₇NO₂', color: '#8b5cf6', isIndicator: true, molarMass: 'Variable', hazardLevel: 'Low', hazardSymbols: ['Safe'], emoji: '🟣' },
    ]
  },
  {
    label: 'Transition Metal Salts',
    color: '#0284c7',
    icon: '✨',
    reagents: [
      { key: 'cu_sulfate',        label: 'CuSO₄',      full: 'Copper(II) Sulfate (Azure Blue)', formula: 'CuSO₄·5H₂O', color: '#0284c7', molarMass: '249.68 g/mol', hazardLevel: 'Moderate', hazardSymbols: ['Toxic'], emoji: '🔷' },
      { key: 'fe_chloride',       label: 'FeCl₃',      full: 'Iron(III) Chloride (Amber)',      formula: 'FeCl₃·6H₂O', color: '#ca8a04', molarMass: '270.30 g/mol', hazardLevel: 'Moderate', hazardSymbols: ['Corrosive'], emoji: '🟠' },
      { key: 'nickel_sulfate',    label: 'NiSO₄',      full: 'Nickel(II) Sulfate (Emerald)',    formula: 'NiSO₄·6H₂O', color: '#16a34a', molarMass: '262.85 g/mol', hazardLevel: 'High', hazardSymbols: ['Toxic', 'Health Hazard'], emoji: '🟢' },
      { key: 'co_chloride',       label: 'CoCl₂',      full: 'Cobalt(II) Chloride (Pink/Blue)', formula: 'CoCl₂·6H₂O', color: '#ec4899', molarMass: '237.93 g/mol', hazardLevel: 'High', hazardSymbols: ['Toxic', 'Health Hazard'], emoji: '💜' },
      { key: 'kscn',              label: 'KSCN',        full: 'Potassium Thiocyanate (Clear)',   formula: 'KSCN', color: '#ffffff', molarMass: '97.18 g/mol', hazardLevel: 'Moderate', hazardSymbols: ['Harmful'], emoji: '🩸' },
      { key: 'kmno4',             label: 'KMnO₄',      full: 'Potassium Permanganate (Purple)', formula: 'KMnO₄', color: '#7e22ce', molarMass: '158.03 g/mol', hazardLevel: 'High', hazardSymbols: ['Oxidizer', 'Toxic'], emoji: '🟣' },
      { key: 'k2cr2o7',           label: 'K₂Cr₂O₇',   full: 'Potassium Dichromate (Orange)',   formula: 'K₂Cr₂O₇', color: '#ea580c', molarMass: '294.18 g/mol', hazardLevel: 'Severe', hazardSymbols: ['Oxidizer', 'Toxic', 'Health Hazard'], emoji: '🟠' },
    ]
  },
  {
    label: 'Precipitant & Halide Salts',
    color: '#ca8a04',
    icon: '💧',
    reagents: [
      { key: 'lead_nitrate',      label: 'Pb(NO₃)₂',  full: 'Lead(II) Nitrate Solution',       formula: 'Pb(NO₃)₂', color: '#f8fafc', molarMass: '331.20 g/mol', hazardLevel: 'Severe', hazardSymbols: ['Toxic', 'Health Hazard'], emoji: '⚪' },
      { key: 'potassium_iodide',  label: 'KI',         full: 'Potassium Iodide Solution',       formula: 'KI', color: '#fef08a', molarMass: '166.00 g/mol', hazardLevel: 'Low', hazardSymbols: ['Safe'], emoji: '✨' },
      { key: 'barium_chloride',   label: 'BaCl₂',      full: 'Barium Chloride Solution',        formula: 'BaCl₂·2H₂O', color: '#f1f5f9', molarMass: '244.26 g/mol', hazardLevel: 'High', hazardSymbols: ['Toxic'], emoji: '⬜' },
      { key: 'silver_nitrate',    label: 'AgNO₃',      full: 'Silver Nitrate (Light-Sensitive)',formula: 'AgNO₃', color: '#f8fafc', molarMass: '169.87 g/mol', hazardLevel: 'High', hazardSymbols: ['Corrosive', 'Oxidizer'], emoji: '🪙' },
      { key: 'sodium_carbonate',  label: 'Na₂CO₃',     full: 'Sodium Carbonate Solution',       formula: 'Na₂CO₃', color: '#0284c7', molarMass: '105.99 g/mol', hazardLevel: 'Low', hazardSymbols: ['Irritant'], emoji: '🔵' },
    ]
  },
  {
    label: 'Solid Granules & Catalysts',
    color: '#0ea5e9',
    icon: '🪨',
    reagents: [
      { key: 'zinc',   label: 'Zn',     full: 'Zinc Metal Granules (H₂ Gas)',       formula: 'Zn', crystalColor: '#94a3b8', isSolid: true, molarMass: '65.38 g/mol', hazardLevel: 'Moderate', hazardSymbols: ['Flammable'], emoji: '💨' },
      { key: 'caco3',  label: 'CaCO₃',  full: 'Calcium Carbonate Chips (Marble)',   formula: 'CaCO₃', crystalColor: '#f8fafc', isSolid: true, molarMass: '100.09 g/mol', hazardLevel: 'Low', hazardSymbols: ['Safe'], emoji: '🫧' },
      { key: 'mno2',   label: 'MnO₂',   full: 'Manganese Dioxide Catalyst Powder',  formula: 'MnO₂', crystalColor: '#1e293b', isSolid: true, molarMass: '86.94 g/mol', hazardLevel: 'Moderate', hazardSymbols: ['Harmful'], emoji: '⚫' },
    ]
  },
  {
    label: 'Solvents, Oxidizers & Rinse',
    color: '#38bdf8',
    icon: '💧',
    reagents: [
      { key: 'pure_water',  label: 'H₂O',    full: 'Deionized Distilled Water',         formula: 'H₂O', color: '#38bdf8', molarMass: '18.015 g/mol', hazardLevel: 'Safe', hazardSymbols: ['Safe'], emoji: '💧' },
      { key: 'h2o2',        label: 'H₂O₂',   full: 'Hydrogen Peroxide (30% Reagent)',   formula: 'H₂O₂', color: '#bae6fd', molarMass: '34.01 g/mol', hazardLevel: 'High', hazardSymbols: ['Oxidizer', 'Corrosive'], emoji: '🧪' },
      { key: 'ethanol',     label: 'EtOH',   full: 'Ethanol (95% ACS Grade)',           formula: 'C₂H₅OH', color: '#f1f5f9', molarMass: '46.07 g/mol', hazardLevel: 'Moderate', hazardSymbols: ['Flammable'], emoji: '🍶' },
      { key: 'acetone',     label: 'Acetone', full: 'Acetone (Technical Solvent)',      formula: 'CH₃COCH₃', color: '#f1f5f9', molarMass: '58.08 g/mol', hazardLevel: 'Moderate', hazardSymbols: ['Flammable', 'Irritant'], emoji: '🧪' },
    ]
  },
];

// Reagent lookup map for names and formulas
const REAGENT_MAP = {};
REAGENT_GROUPS.forEach(g => {
  g.reagents.forEach(r => {
    REAGENT_MAP[r.key] = r;
  });
});

// Category Colors for Equipment Badges
const EQ_CATEGORY_COLORS = {
  'Glassware': '#38bdf8',
  'Heating & Support': '#f97316',
  'Measurement & Sensors': '#10b981',
  'Handling & Transfer': '#06b6d4',
  'Safety & Protection': '#f59e0b',
  'General Laboratory': '#a855f7'
};

// ─── Fundamental Chemistry Rules & Laws Reference ───────────────────────────
const CHEMISTRY_RULES_GUIDE = [
  {
    id: 'conservation_of_mass',
    title: '⚖️ Law of Conservation of Mass & Charge',
    law: 'Matter and electric charge cannot be created or destroyed in chemical transformations.',
    explanation: 'Every balanced chemical equation maintains identical atom counts and net electric charges on reactant and product sides. Stoichiometry dictates molar ratios for complete conversion.',
    practicalTip: 'Always balance atoms first before checking charge conservation in redox reactions.'
  },
  {
    id: 'solubility_rules',
    title: '💧 Solubility Rules & Precipitation (Ksp)',
    law: 'Salts precipitate whenever the reaction ion product (Qsp) exceeds the solubility product constant (Ksp).',
    explanation: 'All nitrates (NO₃⁻), alkali metal ions (Na⁺, K⁺), and ammonium (NH₄⁺) are universally soluble. Chlorides precipitate with Ag⁺ (AgCl↓). Sulfates precipitate with Ba²⁺ (BaSO₄↓). Iodides precipitate with Pb²⁺ (PbI₂ golden spangles).',
    practicalTip: 'PbI₂ has Ksp = 9.8×10⁻⁹ at 25°C, creating a dense shimmering yellow precipitate.'
  },
  {
    id: 'le_chatelier',
    title: '🔥 Le Chatelier\'s Principle of Dynamic Equilibrium',
    law: 'When a chemical system at equilibrium is disturbed, the system shifts to oppose the disturbance.',
    explanation: 'In [Co(H₂O)₆]²⁺(pink) + 4Cl⁻ + Heat ⇌ [CoCl₄]²⁻(blue) + 6H₂O, the forward reaction is endothermic. Heating endothermically shifts the system toward the royal blue tetrahedral complex.',
    practicalTip: 'Cooling shifts the equilibrium back to octahedral pink hexaaqua ions.'
  },
  {
    id: 'acid_base_bronsted',
    title: '🌸 Brønsted-Lowry & Lewis Acid-Base Theory',
    law: 'Acids donate hydronium (H⁺) ions; bases donate hydroxide (OH⁻) ions or electron pairs.',
    explanation: 'Equivalence neutrality occurs when moles of H⁺ strictly equal moles of OH⁻. pH is quantitatively defined as -log₁₀[H⁺]. Acid-base indicators switch color across narrow pKa transition ranges due to quinoid tautomerism.',
    practicalTip: 'Phenolphthalein deprotonates into a vivid pink dianion form specifically at pH ≥ 8.2.'
  },
  {
    id: 'redox_potentials',
    title: '⚡ Redox Chemistry & Standard Potentials (E°)',
    law: 'Electrons spontaneously transfer from the species with lower reduction potential to higher E°.',
    explanation: 'KMnO₄ is a ferocious oxidizing agent (E° = +1.51 V in acid), extracting electrons from organic substrates or H₂O₂ to reduce purple Mn(VII) into clear Mn(II). Zinc metal spontaneously reduces H⁺ to H₂ gas.',
    practicalTip: 'Zinc displaces hydrogen gas with high exothermicity (ΔH = -153.9 kJ/mol).'
  },
  {
    id: 'safety_aaa_protocol',
    title: '⚠️ Laboratory Safety & The "AAA" Protocol',
    law: 'Always Add Acid to Water (AAA); Never pour water directly into concentrated mineral acids!',
    explanation: 'Concentrated sulfuric acid has an extreme enthalpy of hydration (ΔH = -88 kJ/mol). Adding water causes localized flash-boiling at the liquid surface, violently splattering caustic acid droplets and fracturing glassware.',
    practicalTip: 'Always wear lab splash goggles, handle acids in the fume hood, and keep eyewash stations clear.'
  }
];

// ─── Central Order-Independent Reaction Engine ──────────────────────────────
const evaluateReactionEngine = (contents, isBurnerLit, currentTemp) => {
  const has = (k) => contents.includes(k);

  // 0. CRITICAL SAFETY RULE: Water added into concentrated acid (AAA Rule Violation)
  const acidIndex = Math.min(
    contents.indexOf('h2so4') >= 0 ? contents.indexOf('h2so4') : 999,
    contents.indexOf('hno3') >= 0 ? contents.indexOf('hno3') : 999
  );
  const waterIndex = contents.indexOf('pure_water');
  if (waterIndex > 0 && waterIndex > acidIndex && (has('h2so4') || has('hno3'))) {
    return {
      color: '#fef08a',
      ph: 0.8,
      temp: Math.min(95, currentTemp + 28),
      isBubbling: true,
      isSteaming: true,
      isGoldenRain: false,
      precipitateType: null,
      reaction: {
        id: 'water_in_acid_violation',
        title: '⚠️ CRITICAL SAFETY VIOLATION: Water Into Acid!',
        reactionType: 'Safety Hazard',
        equation: 'H₂SO₄(conc) + H₂O(l) → H₃O⁺ + HSO₄⁻',
        netIonic: 'H₂SO₄ + H₂O → H₃O⁺ + HSO₄⁻ (Violent Splattering)',
        spectatorIons: ['None - Caustic Boiling Mist'],
        enthalpy: '-88.0 kJ/mol (Instantaneous Flash Vaporization)',
        chemistryLaw: 'Enthalpy of Hydration & ACS Lab Safety Rule (Always Add Acid to Water)',
        safetyStatus: 'Hazard Violation',
        observation: 'VIOLATION! Never pour water into concentrated acid. Water floats on dense acid and flash-boils, violently spraying boiling corrosive acid. Always Add Acid to water!'
      },
      sound: 'sizzle',
      hazardAlert: true
    };
  }

  // 1. Oxygen Gas Evolution Catalyst (H2O2 + MnO2)
  if (has('h2o2') && has('mno2')) {
    return {
      color: '#e0f2fe',
      ph: 6.8,
      temp: Math.min(85, currentTemp + 18.0),
      isBubbling: true,
      isSteaming: true,
      isGoldenRain: false,
      precipitateType: null,
      reaction: {
        id: 'o2_catalyst',
        title: '💨 Catalytic Decomposition (O₂ Gas Plume)',
        reactionType: 'Gas Evolution / Catalysis',
        equation: '2H₂O₂(aq) → 2H₂O(l) + O₂↑(g) [Catalyst: MnO₂]',
        netIonic: '2H₂O₂(aq) → 2H₂O(l) + O₂(g)↑',
        spectatorIons: ['MnO₂(s) catalyst unconsumed'],
        enthalpy: '-98.2 kJ/mol (Exothermic Decomposition)',
        chemistryLaw: 'Heterogeneous Catalytic Reaction Kinetics',
        safetyStatus: 'Compliant',
        observation: 'Rapid vigorous effervescence! Black MnO₂ provides catalytic surface sites, accelerating H₂O₂ decomposition into pure oxygen gas and warm steam.'
      },
      confettiColors: ['#38bdf8', '#0ea5e9', '#ffffff'],
      sound: 'bubble'
    };
  }

  // 2. Golden Rain PbI2
  if (has('lead_nitrate') && has('potassium_iodide')) {
    return {
      color: '#eab308',
      ph: 5.50,
      temp: currentTemp,
      isBubbling: false,
      isSteaming: isBurnerLit,
      isGoldenRain: true,
      precipitateType: 'golden',
      reaction: {
        id: 'golden_rain',
        title: '✨ Golden Rain (PbI₂ Crystallization)',
        reactionType: 'Precipitation',
        equation: 'Pb(NO₃)₂(aq) + 2KI(aq) → PbI₂(s)↓ + 2KNO₃(aq)',
        netIonic: 'Pb²⁺(aq) + 2I⁻(aq) → PbI₂(s)↓',
        spectatorIons: ['K⁺(aq)', 'NO₃⁻(aq)'],
        enthalpy: '-62.8 kJ/mol (Exothermic Precipitation)',
        chemistryLaw: 'Solubility Product Constant (Ksp = 9.8×10⁻⁹ at 25°C)',
        safetyStatus: 'Compliant',
        observation: 'Dense glittering golden-yellow crystalline spangles precipitate and flutter in solution (Ksp = 9.8×10⁻⁹).'
      },
      confettiColors: ['#eab308', '#facc15', '#fde047'],
      sound: 'reaction'
    };
  }

  // 3. Blood-Red Thiocyanate Complex
  if (has('fe_chloride') && has('kscn')) {
    return {
      color: '#991b1b',
      ph: 2.10,
      temp: currentTemp,
      isBubbling: false,
      isSteaming: isBurnerLit,
      isGoldenRain: false,
      precipitateType: null,
      reaction: {
        id: 'blood_red',
        title: '🩸 Blood-Red Thiocyanate Complex',
        reactionType: 'Complexation',
        equation: 'FeCl₃(aq) + 3KSCN(aq) ⇌ [Fe(SCN)]²⁺(aq) + 2Cl⁻(aq) + 3K⁺(aq)',
        netIonic: 'Fe³⁺(aq) + SCN⁻(aq) ⇌ [Fe(SCN)]²⁺(aq)',
        spectatorIons: ['K⁺(aq)', 'Cl⁻(aq)'],
        enthalpy: '-6.5 kJ/mol (Exothermic Coordination)',
        chemistryLaw: 'Complex Formation Constant (Kf = 890)',
        safetyStatus: 'Compliant',
        observation: 'Instant formation of vivid blood-red thiocyanate complex. Diagnostic iron(III) test (Kf = 890).'
      },
      confettiColors: ['#991b1b', '#ef4444', '#b91c1c'],
      sound: 'reaction'
    };
  }

  // 4. Royal Blue Tetraamminecopper(II)
  if (has('cu_sulfate') && has('ammonia')) {
    return {
      color: '#1e3a8a',
      ph: 10.50,
      temp: currentTemp,
      isBubbling: false,
      isSteaming: isBurnerLit,
      isGoldenRain: false,
      precipitateType: null,
      reaction: {
        id: 'tetraammine_copper',
        title: '🔷 Royal Blue Tetraamminecopper(II)',
        reactionType: 'Complexation',
        equation: 'CuSO₄(aq) + 4NH₃(aq) + 2H₂O(l) ⇌ [Cu(NH₃)₄(H₂O)₂]²⁺(aq) + SO₄²⁻(aq)',
        netIonic: 'Cu²⁺(aq) + 4NH₃(aq) ⇌ [Cu(NH₃)₄]²⁺(aq)',
        spectatorIons: ['SO₄²⁻(aq)'],
        enthalpy: '-86.0 kJ/mol (Stepwise Ligand Displacement)',
        chemistryLaw: 'Spectrochemical Series & Ligand Field Stabilization (Kf = 2.1×10¹³)',
        safetyStatus: 'Compliant',
        observation: 'Deep royal-blue tetraamminecopper(II) coordination complex formed as ammonia displaces aqua ligands.'
      },
      confettiColors: ['#1e3a8a', '#2563eb', '#38bdf8'],
      sound: 'reaction'
    };
  }

  // 5. Copper(II) Hydroxide
  if (has('cu_sulfate') && has('naoh')) {
    return {
      color: '#38bdf8',
      ph: 12.0,
      temp: currentTemp,
      isBubbling: false,
      isSteaming: isBurnerLit,
      isGoldenRain: false,
      precipitateType: 'azure',
      reaction: {
        id: 'cu_hydroxide',
        title: '🔹 Copper(II) Hydroxide Precipitate',
        reactionType: 'Precipitation',
        equation: 'CuSO₄(aq) + 2NaOH(aq) → Cu(OH)₂(s)↓ + Na₂SO₄(aq)',
        netIonic: 'Cu²⁺(aq) + 2OH⁻(aq) → Cu(OH)₂(s)↓',
        spectatorIons: ['Na⁺(aq)', 'SO₄²⁻(aq)'],
        enthalpy: '-54.1 kJ/mol (Precipitation)',
        chemistryLaw: 'Solubility Product Constant (Ksp = 2.2×10⁻²⁰)',
        safetyStatus: 'Compliant',
        observation: 'Pale azure gelatinous precipitate of copper(II) hydroxide forms (Ksp = 2.2×10⁻²⁰).'
      },
      sound: 'reaction'
    };
  }

  // 6. Ferric Hydroxide Rust Precipitate
  if (has('fe_chloride') && has('naoh')) {
    return {
      color: '#9a3412',
      ph: 11.5,
      temp: currentTemp,
      isBubbling: false,
      isSteaming: isBurnerLit,
      isGoldenRain: false,
      precipitateType: 'brown',
      reaction: {
        id: 'fe_hydroxide',
        title: '🧱 Iron(III) Hydroxide Rust Precipitate',
        reactionType: 'Precipitation',
        equation: 'FeCl₃(aq) + 3NaOH(aq) → Fe(OH)₃(s)↓ + 3NaCl(aq)',
        netIonic: 'Fe³⁺(aq) + 3OH⁻(aq) → Fe(OH)₃(s)↓',
        spectatorIons: ['Na⁺(aq)', 'Cl⁻(aq)'],
        enthalpy: '-78.2 kJ/mol (Precipitation)',
        chemistryLaw: 'Extreme Insoluble Hydroxide Rule (Ksp = 2.8×10⁻³⁹)',
        safetyStatus: 'Compliant',
        observation: 'Heavy reddish-brown flocculent gelatinous precipitate of iron(III) hydroxide forms.'
      },
      sound: 'reaction'
    };
  }

  // 7. Hexaamminenickel(II) Complex
  if (has('nickel_sulfate') && has('ammonia')) {
    return {
      color: '#7c3aed',
      ph: 10.2,
      temp: currentTemp,
      isBubbling: false,
      isSteaming: isBurnerLit,
      isGoldenRain: false,
      precipitateType: null,
      reaction: {
        id: 'nickel_complex',
        title: '💜 Hexaamminenickel(II) Complex',
        reactionType: 'Complexation',
        equation: 'NiSO₄(aq) + 6NH₃(aq) ⇌ [Ni(NH₃)₆]²⁺(aq) + SO₄²⁻(aq)',
        netIonic: 'Ni²⁺(aq) + 6NH₃(aq) ⇌ [Ni(NH₃)₆]²⁺(aq)',
        spectatorIons: ['SO₄²⁻(aq)'],
        enthalpy: '-90.0 kJ/mol (Ligand Displacement)',
        chemistryLaw: 'Octahedral Ligand Field Splitting (Kf = 1.0×10⁹)',
        safetyStatus: 'Compliant',
        observation: 'Green nickel solution turns to a rich violet-blue octahedral hexaammine complex.'
      },
      sound: 'reaction'
    };
  }

  // 8. Barium Sulfate White Precipitate
  if (has('barium_chloride') && (has('h2so4') || has('cu_sulfate') || has('nickel_sulfate'))) {
    return {
      color: '#f1f5f9',
      ph: has('h2so4') ? 1.20 : 6.00,
      temp: currentTemp,
      isBubbling: false,
      isSteaming: isBurnerLit,
      isGoldenRain: false,
      precipitateType: 'white',
      reaction: {
        id: 'barium_sulfate',
        title: '⬜ Barium Sulfate White Ppt',
        reactionType: 'Precipitation',
        equation: 'BaCl₂(aq) + H₂SO₄(aq) → BaSO₄(s)↓ + 2HCl(aq)',
        netIonic: 'Ba²⁺(aq) + SO₄²⁻(aq) → BaSO₄(s)↓',
        spectatorIons: ['Cl⁻(aq)', 'H⁺(aq)'],
        enthalpy: '-24.5 kJ/mol (Precipitation)',
        chemistryLaw: 'Barium Sulfate Ksp = 1.1×10⁻¹⁰ (Insoluble in Mineral Acid)',
        safetyStatus: 'Compliant',
        observation: 'Heavy dense white precipitate forms instantly. Highly insoluble (Ksp = 1.1×10⁻¹⁰) even in mineral acids.'
      },
      sound: 'reaction'
    };
  }

  // 9. Silver Chloride Curdy White Precipitate
  if (has('silver_nitrate') && (has('hcl') || has('barium_chloride') || has('fe_chloride') || has('co_chloride'))) {
    return {
      color: '#f8fafc',
      ph: has('hcl') ? 1.40 : 6.50,
      temp: currentTemp,
      isBubbling: false,
      isSteaming: isBurnerLit,
      isGoldenRain: false,
      precipitateType: 'white',
      reaction: {
        id: 'silver_chloride',
        title: '🪙 Silver Chloride Curd',
        reactionType: 'Precipitation',
        equation: 'AgNO₃(aq) + HCl(aq) → AgCl(s)↓ + HNO₃(aq)',
        netIonic: 'Ag⁺(aq) + Cl⁻(aq) → AgCl(s)↓',
        spectatorIons: ['NO₃⁻(aq)', 'H⁺(aq)'],
        enthalpy: '-65.5 kJ/mol (Precipitation)',
        chemistryLaw: 'Silver Halide Solubility (Ksp = 1.8×10⁻¹⁰)',
        safetyStatus: 'Compliant',
        observation: 'Photolytic curdy white precipitate of silver chloride precipitates immediately.'
      },
      sound: 'reaction'
    };
  }

  // 10. Carbon Dioxide Effervescence
  if ((has('sodium_carbonate') || has('caco3')) && (has('hcl') || has('h2so4') || has('acetic_acid') || has('hno3'))) {
    return {
      color: '#38bdf8',
      ph: 3.50,
      temp: Math.min(60, currentTemp + 3.0),
      isBubbling: true,
      isSteaming: isBurnerLit,
      isGoldenRain: false,
      precipitateType: null,
      reaction: {
        id: 'co2_fizz',
        title: '🫧 CO₂ Effervescence',
        reactionType: 'Gas Evolution / Acid-Base',
        equation: 'Na₂CO₃(aq) + 2HCl(aq) → 2NaCl(aq) + H₂O(l) + CO₂↑(g)',
        netIonic: 'CO₃²⁻(aq) + 2H⁺(aq) → H₂O(l) + CO₂(g)↑',
        spectatorIons: ['Na⁺(aq)', 'Cl⁻(aq)'],
        enthalpy: '-28.4 kJ/mol',
        chemistryLaw: 'Le Chatelier: Gas Departure Irreversibly Drives Reaction Forward',
        safetyStatus: 'Compliant',
        observation: 'Rapid vigorous bubbling and foaming as carbon dioxide gas evolves from solution.'
      },
      sound: 'bubble'
    };
  }

  // 11. Hydrogen Gas Evolution
  if (has('zinc') && (has('hcl') || has('h2so4') || has('hno3'))) {
    return {
      color: '#06b6d4',
      ph: 1.80,
      temp: Math.min(85, currentTemp + 12.5),
      isBubbling: true,
      isSteaming: isBurnerLit || currentTemp > 50,
      isGoldenRain: false,
      precipitateType: null,
      reaction: {
        id: 'h2_gas',
        title: '💨 Hydrogen Evolution',
        reactionType: 'Gas Evolution / Single Replacement',
        equation: 'Zn(s) + 2HCl(aq) → ZnCl₂(aq) + H₂↑(g) + Heat',
        netIonic: 'Zn(s) + 2H⁺(aq) → Zn²⁺(aq) + H₂(g)↑',
        spectatorIons: ['Cl⁻(aq)'],
        enthalpy: '-153.9 kJ/mol (Exothermic Surge)',
        chemistryLaw: 'Electrochemical Activity Series (Zn E° = -0.76 V)',
        safetyStatus: 'Compliant',
        observation: 'Exothermic metal displacement! Vigorous H₂ bubbles effervesce with a +12.5 °C temperature surge.'
      },
      sound: 'bubble'
    };
  }

  // 12. Permanganate Redox Decolorization
  if (has('kmno4') && (has('h2so4') || has('hcl')) && (has('pure_water') || has('h2o2') || has('zinc') || contents.length >= 3)) {
    return {
      color: '#fdf2f8',
      ph: 1.20,
      temp: Math.min(80, currentTemp + 4.0),
      isBubbling: has('zinc') || has('h2o2'),
      isSteaming: isBurnerLit,
      isGoldenRain: false,
      precipitateType: null,
      reaction: {
        id: 'permanganate_redox',
        title: '🟣 KMnO₄ Decolorization',
        reactionType: 'Redox',
        equation: '2KMnO₄ + 3H₂SO₄ + 5H₂O₂ → 2MnSO₄ + K₂SO₄ + 8H₂O + 5O₂↑',
        netIonic: '2MnO₄⁻ + 6H⁺ + 5H₂O₂ → 2Mn²⁺ + 8H₂O + 5O₂↑',
        spectatorIons: ['K⁺', 'SO₄²⁻'],
        enthalpy: '-625.0 kJ/mol (E° = +1.51 V)',
        chemistryLaw: 'Nernst Standard Reduction Potential',
        safetyStatus: 'Compliant',
        observation: 'Powerful redox reaction! Deep imperial purple permanganate reduces to nearly colorless Mn²⁺ ions.'
      },
      sound: 'reaction'
    };
  }

  // 13. Dichromate Reduction
  if (has('k2cr2o7') && (has('ethanol') || (has('hcl') && has('zinc')))) {
    return {
      color: '#16a34a',
      ph: 2.0,
      temp: Math.min(80, currentTemp + 5.0),
      isBubbling: has('zinc'),
      isSteaming: isBurnerLit,
      isGoldenRain: false,
      precipitateType: null,
      reaction: {
        id: 'dichromate_reduction',
        title: '🟢 Dichromate Reduction to Cr³⁺',
        reactionType: 'Redox',
        equation: 'K₂Cr₂O₇ + 3C₂H₅OH + 8HCl → 2CrCl₃ + 3CH₃CHO + 2KCl + 7H₂O',
        netIonic: 'Cr₂O₇²⁻ + 3C₂H₅OH + 8H⁺ → 2Cr³⁺ + 3CH₃CHO + 7H₂O',
        spectatorIons: ['K⁺', 'Cl⁻'],
        enthalpy: '-480.0 kJ/mol (E° = +1.33 V)',
        chemistryLaw: 'Hexavalent Chromium Reduction & Alcohol Oxidation',
        safetyStatus: 'Compliant',
        observation: 'Bright orange dichromate reduced to emerald green chromium(III) ions.'
      },
      sound: 'reaction'
    };
  }

  // 14. Cobalt Equilibrium (Le Chatelier)
  if (has('co_chloride')) {
    if (isBurnerLit || currentTemp > 50) {
      return {
        color: '#1e40af',
        ph: 5.2,
        temp: currentTemp,
        isBubbling: false,
        isSteaming: isBurnerLit,
        isGoldenRain: false,
        precipitateType: null,
        reaction: {
          id: 'cobalt_equilibrium',
          title: '🔥 Cobalt Le Chatelier (Heat Shift)',
          reactionType: 'Equilibrium / Complexation',
          equation: '[Co(H₂O)₆]²⁺(pink) + 4Cl⁻ + Heat ⇌ [CoCl₄]²⁻(blue) + 6H₂O',
          netIonic: '[Co(H₂O)₆]²⁺ + 4Cl⁻ + Heat ⇌ [CoCl₄]²⁻ + 6H₂O',
          spectatorIons: ['None'],
          enthalpy: '+50.0 kJ/mol (Endothermic Heat Shift)',
          chemistryLaw: "Le Chatelier's Principle: Thermal Shift Toward Blue Complex",
          safetyStatus: 'Compliant',
          observation: 'Heating endothermically drives equilibrium toward tetrahedral royal-blue tetrachlorocobaltate.'
        },
        sound: 'flame'
      };
    } else {
      return {
        color: '#f43f5e',
        ph: 5.8,
        temp: currentTemp,
        isBubbling: false,
        isSteaming: false,
        isGoldenRain: false,
        precipitateType: null,
        reaction: {
          id: 'cobalt_hexaaqua',
          title: '💜 Cobalt(II) Hexaaqua Ion',
          reactionType: 'Coordination',
          equation: 'CoCl₂ + 6H₂O → [Co(H₂O)₆]²⁺(pink) + 2Cl⁻',
          netIonic: 'Co²⁺(aq) + 6H₂O → [Co(H₂O)₆]²⁺(aq)',
          spectatorIons: ['Cl⁻'],
          enthalpy: '-30.2 kJ/mol',
          chemistryLaw: 'Octahedral Crystal Field Splitting (Δoct)',
          safetyStatus: 'Compliant',
          observation: 'Characteristic pink octahedral hexaaquacobalt(II) ion in aqueous solution.'
        }
      };
    }
  }

  // Compute acid vs base balance for pH
  let acidEq = 0;
  let baseEq = 0;
  if (has('h2so4')) acidEq += 3.5;
  if (has('hno3')) acidEq += 2.8;
  if (has('hcl')) acidEq += 2.0;
  if (has('acetic_acid')) acidEq += 0.8;
  if (has('naoh')) baseEq += 2.4;
  if (has('ammonia')) baseEq += 1.3;
  if (has('sodium_carbonate')) baseEq += 1.0;

  let calculatedPh = 7.0;
  if (acidEq > baseEq) {
    calculatedPh = Math.max(0.6, 7.0 - (acidEq - baseEq) * 2.2);
  } else if (baseEq > acidEq) {
    calculatedPh = Math.min(13.8, 7.0 + (baseEq - acidEq) * 2.2);
  }

  // Strong Acid + Strong Base Neutralization
  if ((has('hcl') || has('h2so4') || has('hno3')) && has('naoh')) {
    return {
      color: calculatedPh >= 8.2 && has('phenolphthalein') ? '#ec4899' : '#e0f2fe',
      ph: calculatedPh,
      temp: Math.min(65, currentTemp + 4.5),
      isBubbling: false,
      isSteaming: isBurnerLit,
      isGoldenRain: false,
      precipitateType: null,
      reaction: {
        id: 'neutralization',
        title: `🌸 Acid-Base Neutralization (pH ${calculatedPh.toFixed(2)})`,
        reactionType: 'Acid-Base Neutralization',
        equation: 'HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l) + Heat',
        netIonic: 'H⁺(aq) + OH⁻(aq) → H₂O(l)',
        spectatorIons: ['Na⁺(aq)', 'Cl⁻(aq)'],
        enthalpy: '-57.3 kJ/mol (Standard Heat of Neutralization)',
        chemistryLaw: 'Bronsted-Lowry Stoichiometric Neutrality',
        safetyStatus: 'Compliant',
        observation: `Proton transfer neutralization. Hydronium and hydroxide ions combine into water with exothermic heat release (pH ${calculatedPh.toFixed(2)}).`
      },
      sound: 'reaction',
      confettiColors: calculatedPh >= 8.2 ? ['#ec4899', '#f43f5e', '#a855f7'] : undefined
    };
  }

  // Check Indicators
  if (has('phenolphthalein')) {
    if (calculatedPh >= 8.2) {
      return {
        color: '#ec4899',
        ph: calculatedPh,
        temp: currentTemp,
        isBubbling: false,
        isSteaming: isBurnerLit,
        isGoldenRain: false,
        precipitateType: null,
        reaction: {
          id: 'phenolphthalein_pink',
          title: `🌸 Phenolphthalein Pink (pH ${calculatedPh.toFixed(2)})`,
          reactionType: 'Indicator Transition',
          equation: 'HIn(colorless) ⇌ In²⁻(pink) + 2H⁺',
          netIonic: 'HIn ⇌ In²⁻ + 2H⁺ (pKa = 9.3)',
          spectatorIons: ['None'],
          enthalpy: '0 kJ/mol (Chromophore Deprotonation)',
          chemistryLaw: 'Conjugate Acid-Base Chromophore Resonance (Clear < 8.2 ≤ Pink)',
          safetyStatus: 'Compliant',
          observation: `Basic solution (pH ${calculatedPh.toFixed(2)}) deprotonates phenolphthalein into vivid pink dianion form.`
        },
        sound: 'reaction'
      };
    }
  }

  if (has('methyl_orange')) {
    const mColor = calculatedPh < 3.1 ? '#ef4444' : calculatedPh < 4.4 ? '#f97316' : '#eab308';
    return {
      color: mColor,
      ph: calculatedPh,
      temp: currentTemp,
      isBubbling: false,
      isSteaming: isBurnerLit,
      isGoldenRain: false,
      precipitateType: null,
      reaction: {
        id: 'methyl_orange_ind',
        title: `🍊 Methyl Orange (pH ${calculatedPh.toFixed(2)})`,
        reactionType: 'Indicator Transition',
        equation: 'HIn(red) ⇌ In⁻(yellow) + H⁺',
        netIonic: 'HIn(red) ⇌ In⁻(yellow) + H⁺',
        spectatorIons: ['None'],
        enthalpy: '0 kJ/mol',
        chemistryLaw: 'Azo Chromophore Quinoid Tautomerism',
        safetyStatus: 'Compliant',
        observation: `Indicator shows ${calculatedPh < 3.1 ? 'red (acid)' : calculatedPh < 4.4 ? 'orange (transition)' : 'yellow (base)'} at pH ${calculatedPh.toFixed(2)}.`
      }
    };
  }

  if (has('litmus')) {
    const lColor = calculatedPh < 6.0 ? '#ef4444' : calculatedPh > 8.0 ? '#3b82f6' : '#a855f7';
    return {
      color: lColor,
      ph: calculatedPh,
      temp: currentTemp,
      isBubbling: false,
      isSteaming: isBurnerLit,
      isGoldenRain: false,
      precipitateType: null,
      reaction: {
        id: 'litmus_ind',
        title: `🟣 Litmus Indicator (pH ${calculatedPh.toFixed(2)})`,
        reactionType: 'Indicator Transition',
        equation: 'HLit(red) ⇌ Lit⁻(blue) + H⁺',
        netIonic: 'HLit(red) ⇌ Lit⁻(blue) + H⁺',
        spectatorIons: ['None'],
        enthalpy: '0 kJ/mol',
        chemistryLaw: 'Phenoxazone Chromophore Deprotonation',
        safetyStatus: 'Compliant',
        observation: `Litmus indicates ${calculatedPh < 6.0 ? 'acidic (red)' : calculatedPh > 8.0 ? 'alkaline (blue)' : 'neutral (purple)'} medium.`
      }
    };
  }

  if (has('btb')) {
    const bColor = calculatedPh < 6.0 ? '#f59e0b' : calculatedPh > 7.6 ? '#3b82f6' : '#10b981';
    return {
      color: bColor,
      ph: calculatedPh,
      temp: currentTemp,
      isBubbling: false,
      isSteaming: isBurnerLit,
      isGoldenRain: false,
      precipitateType: null,
      reaction: {
        id: 'btb_ind',
        title: `🔷 Bromothymol Blue (pH ${calculatedPh.toFixed(2)})`,
        reactionType: 'Indicator Transition',
        equation: 'HIn(yellow) ⇌ In⁻(blue) + H⁺',
        netIonic: 'HIn(yellow) ⇌ In⁻(blue) + H⁺',
        spectatorIons: ['None'],
        enthalpy: '0 kJ/mol',
        chemistryLaw: 'Sulfonephthalein Dye Chromophore',
        safetyStatus: 'Compliant',
        observation: `BTB indicates ${calculatedPh < 6.0 ? 'acidic (yellow)' : calculatedPh > 7.6 ? 'basic (blue)' : 'neutral (green)'} medium.`
      }
    };
  }

  // Natural Color Blending for mixed solutes
  let blendColor = '#38bdf8';
  if (has('cu_sulfate') && has('fe_chloride')) {
    blendColor = '#059669'; // Emerald green
  } else if (has('kmno4')) {
    blendColor = '#7e22ce'; // Imperial purple
  } else if (has('k2cr2o7')) {
    blendColor = '#ea580c'; // Dichromate orange
  } else if (has('cu_sulfate')) {
    blendColor = '#0284c7'; // Azure blue
  } else if (has('fe_chloride')) {
    blendColor = '#ca8a04'; // Ferric amber
  } else if (has('nickel_sulfate')) {
    blendColor = '#16a34a'; // Nickel green
  } else if (has('hcl') || has('h2so4') || has('hno3')) {
    blendColor = '#e0f2fe'; // Clear acidic
  } else if (has('naoh') || has('ammonia')) {
    blendColor = '#f0fdf4'; // Clear alkaline
  }

  return {
    color: blendColor,
    ph: calculatedPh,
    temp: currentTemp,
    isBubbling: false,
    isSteaming: isBurnerLit,
    isGoldenRain: false,
    precipitateType: null,
    reaction: null
  };
};

// ─── VirtualLabPage Component ───────────────────────────────────────────────
const VirtualLabPage = () => {
  const { user, getDashboardRoute } = useAuth();
  const [searchParams] = useSearchParams();
  const selectedExpId = searchParams.get('experiment');
  const outletCtx = useOutletContext() || {};
  const { labFullscreen, setLabFullscreen } = outletCtx;

  const handleToggleFullscreen = () => {
    if (setLabFullscreen) {
      setLabFullscreen(prev => !prev);
    } else {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    }
  };

  // Responsive state
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1440
  );

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobile = windowWidth < 768;
  const isTablet = windowWidth >= 768 && windowWidth < 1024;
  const isCompactViewport = windowWidth < 1024;

  // UI Panels state (Sidebar, Sensors, Dock, Reagents)
  const [sidebarOpen, setSidebarOpen] = useState(windowWidth >= 1024);
  const [sensorsOpen, setSensorsOpen] = useState(windowWidth >= 768);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [quickReagentsOpen, setQuickReagentsOpen] = useState(true);
  const [cameraBarCollapsed, setCameraBarCollapsed] = useState(false);

  // Experiment data
  const [experimentsList, setExperimentsList] = useState([]);
  const [currentExperiment, setCurrentExperiment] = useState(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  // 3D Visual States
  const [beakerColor, setBeakerColor] = useState('#38bdf8');
  const [beakerLevel, setBeakerLevel] = useState(0.35);
  const [flaskColor, setFlaskColor] = useState('#e0f2fe');
  const [flaskLevel, setFlaskLevel] = useState(0.4);
  const [isBurnerLit, setIsBurnerLit] = useState(false);
  const [isDispensing, setIsDispensing] = useState(false);
  const [isBubbling, setIsBubbling] = useState(false);
  const [isSteaming, setIsSteaming] = useState(false);
  const [isGoldenRain, setIsGoldenRain] = useState(false);
  const [isStirrerOn, setIsStirrerOn] = useState(false);
  const [precipitateType, setPrecipitateType] = useState(null);
  const [pouringState, setPouringState] = useState(null);
  const [doseVolume, setDoseVolume] = useState(10); // 1 (drop), 10 (aliquot), 25 (bulk)
  const [rulesModalOpen, setRulesModalOpen] = useState(false);
  const [safetyAlert, setSafetyAlert] = useState(null);

  // 360 Camera Controls
  const [autoRotate, setAutoRotate] = useState(false);
  const [cameraPreset, setCameraPreset] = useState('front');
  const [isMuted, setIsMuted] = useState(false);

  // Instrument readings
  const [phValue, setPhValue] = useState(7.00);
  const [temperature, setTemperature] = useState(25.0);
  const [scaleReading, setScaleReading] = useState('142.350 g');
  const [titrantDelivered, setTitrantDelivered] = useState(0.0);
  const [hasReachedEndpoint, setHasReachedEndpoint] = useState(false);
  const [beakerContents, setBeakerContents] = useState([]);

  // Active Reaction & Live Log
  const [activeReaction, setActiveReaction] = useState(null);
  const [reactionLogs, setReactionLogs] = useState([
    {
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      action: 'Workbench Initialized',
      observation: 'Borosilicate glassware, 360° orbit controls, and analytical sensors calibrated to 25.0 °C.',
      color: '#38bdf8'
    }
  ]);

  // Interactive Toast
  const [equipmentToast, setEquipmentToast] = useState(null);
  const toastTimeoutRef = useRef(null);

  // Sidebar Tabs & Modals
  const [activePanel, setActivePanel] = useState('reactions');
  const [reagentGroupOpen, setReagentGroupOpen] = useState({ 'Acids & Bases': true });
  const [inspectorModalOpen, setInspectorModalOpen] = useState(false);
  const [inspectedItem, setInspectedItem] = useState(null);
  const [equipmentList, setEquipmentList] = useState([]);
  const [equipmentSearch, setEquipmentSearch] = useState('');
  const [selectedEqCategory, setSelectedEqCategory] = useState('All');
  const [periodicTableOpen, setPeriodicTableOpen] = useState(false);

  // Sound mute sync
  useEffect(() => {
    sounds.setMuted(isMuted);
  }, [isMuted]);

  // Load backend data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [expRes, eqRes] = await Promise.all([
          api.get('/experiments?limit=100'),
          api.get('/equipment?limit=100')
        ]);
        if (expRes.data.success && expRes.data.data.length > 0) {
          let allExps = expRes.data.data;
          let found = selectedExpId ? allExps.find(e => e._id === selectedExpId) : allExps[0];
          if (selectedExpId && !found) {
            try {
              const singleRes = await api.get(`/experiments/${selectedExpId}`);
              if (singleRes.data?.success && singleRes.data.data) {
                found = singleRes.data.data;
                allExps = [found, ...allExps];
              }
            } catch (_) {
              // Fallback to first available experiment
            }
          }
          setExperimentsList(allExps);
          setCurrentExperiment(found || allExps[0]);
        }
        if (eqRes.data.success) setEquipmentList(eqRes.data.data);
      } catch (err) {
        console.error('Failed to load lab data:', err);
      }
    };
    fetchData();
  }, [selectedExpId]);

  const showToast = useCallback((title, subtitle, icon = '🧪') => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setEquipmentToast({ title, subtitle, icon });
    toastTimeoutRef.current = setTimeout(() => {
      setEquipmentToast(null);
    }, 3200);
  }, []);

  const addLog = useCallback((action, observation, equation = '', color = '#0284c7') => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setReactionLogs(prev => [{ time, action, observation, equation, color }, ...prev]);
  }, []);

  // ── Central Reaction Dispatcher ───────────────────────────────────────────
  const applyReactionState = useCallback((newContents, litBurner, newTemp, triggerSource = '') => {
    const result = evaluateReactionEngine(newContents, litBurner, newTemp);

    setBeakerColor(result.color);
    setPhValue(result.ph);
    setTemperature(result.temp);
    setIsGoldenRain(Boolean(result.isGoldenRain));
    setPrecipitateType(result.precipitateType || null);
    setIsBubbling(Boolean(result.isBubbling) || isStirrerOn || litBurner);
    setIsSteaming(litBurner || result.temp > 55 || Boolean(result.isSteaming));

    if (result.reaction) {
      setActiveReaction(result.reaction);
      if (result.reaction.safetyStatus === 'Hazard Violation') {
        sounds.playSafetyWarning();
        setSafetyAlert({
          title: result.reaction.title,
          message: result.reaction.observation,
          law: result.reaction.chemistryLaw
        });
      } else if (result.sound === 'reaction') sounds.playReaction();
      else if (result.sound === 'bubble') sounds.playBubble();
      else if (result.sound === 'flame') sounds.playFlame();
      else if (result.sound === 'sizzle') sounds.playSizzle();

      if (result.confettiColors) {
        confetti({
          particleCount: 75,
          spread: 65,
          colors: result.confettiColors,
          origin: { y: 0.6 }
        });
      }

      addLog(result.reaction.title, result.reaction.observation, result.reaction.equation, result.color);
      showToast(result.reaction.title, result.reaction.equation, result.reaction.safetyStatus === 'Hazard Violation' ? '⚠️' : '⚗️');
    } else if (triggerSource) {
      addLog(`Added ${triggerSource}`, `Solution color adjusted to ${result.color} · pH ${typeof result.ph === 'number' ? result.ph.toFixed(2) : result.ph}`, '', result.color);
    }
  }, [addLog, isStirrerOn, showToast]);

  // ── Run Instant Recipe ─────────────────────────────────────────────────────
  const handleRunRecipe = (recipe) => {
    setBeakerContents(recipe.chemicals);
    setBeakerColor(recipe.color);
    setBeakerLevel(0.65);
    setPhValue(recipe.ph);
    setTemperature(recipe.temp);
    setIsGoldenRain(Boolean(recipe.isGoldenRain));
    setPrecipitateType(recipe.precipitateType || null);
    setIsBubbling(Boolean(recipe.isBubbling) || isStirrerOn);
    setIsBurnerLit(Boolean(recipe.burnerLit));
    setIsSteaming(recipe.temp > 55 || Boolean(recipe.burnerLit));
    setScaleReading(`${(142.35 + recipe.chemicals.length * 8.42).toFixed(3)} g`);

    if (recipe.safetyStatus === 'Hazard Violation') {
      sounds.playSafetyWarning();
      setSafetyAlert({
        title: recipe.title,
        message: recipe.observation,
        law: recipe.chemistryLaw
      });
    } else if (recipe.sound === 'reaction') sounds.playReaction();
    else if (recipe.sound === 'bubble') sounds.playBubble();
    else if (recipe.sound === 'flame') sounds.playFlame();
    else if (recipe.sound === 'sizzle') sounds.playSizzle();

    if (recipe.confettiColors) {
      confetti({
        particleCount: 80,
        spread: 65,
        colors: recipe.confettiColors,
        origin: { y: 0.6 }
      });
    }

    setActiveReaction({
      title: recipe.title,
      equation: recipe.equation,
      netIonic: recipe.netIonic,
      spectatorIons: recipe.spectatorIons,
      reactionType: recipe.reactionType,
      enthalpy: recipe.enthalpy,
      chemistryLaw: recipe.chemistryLaw,
      safetyStatus: recipe.safetyStatus,
      observation: recipe.observation
    });

    addLog(recipe.title, recipe.observation, recipe.equation, recipe.color);
    showToast(recipe.title, recipe.equation, recipe.safetyStatus === 'Hazard Violation' ? '⚠️' : '✨');
  };

  // ── Titration Dispense ───────────────────────────────────────────────────────
  const handleDispenseTitrant = () => {
    setIsDispensing(true);
    sounds.playDrip();
    const newDelivered = parseFloat((titrantDelivered + 1.0).toFixed(1));
    setTitrantDelivered(newDelivered);

    let computedPh = 1.0;
    if (newDelivered < 20.0) computedPh = 1.0 + (newDelivered / 20.0) * 1.5;
    else if (newDelivered < 24.5) computedPh = 2.5 + ((newDelivered - 20.0) / 4.5) * 1.5;
    else if (newDelivered < 25.0) computedPh = 4.0 + ((newDelivered - 24.5) / 0.5) * 2.5;
    else if (newDelivered === 25.0) computedPh = 8.24;
    else computedPh = 11.5 + Math.min(1.5, (newDelivered - 25.0) * 0.2);

    setPhValue(computedPh.toFixed(2));
    setFlaskLevel(Math.min(0.85, 0.4 + (newDelivered / 50.0) * 0.45));

    if (newDelivered >= 25.0 && !hasReachedEndpoint) {
      setHasReachedEndpoint(true);
      setFlaskColor('#f43f5e');
      sounds.playReaction();
      confetti({ particleCount: 95, spread: 70, colors: ['#f43f5e', '#ec4899', '#38bdf8'], origin: { y: 0.6 } });
      addLog('🎉 Endpoint Reached!', `${newDelivered} mL delivered. Solution turned faint pink at pH 8.24.`, 'HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)', '#f43f5e');
      setActiveReaction({ title: 'Neutralization Equivalence Point', equation: 'H⁺(aq) + OH⁻(aq) → H₂O(l)', observation: 'Stoichiometric match; phenolphthalein turned faint pink (pH 8.24).' });
      showToast('🎉 Titration Endpoint!', `${newDelivered} mL delivered · pH 8.24 Persistent Pink`, '🧪');
    } else {
      addLog(`Dispensed 1.0 mL NaOH`, `Total: ${newDelivered} mL · pH ${computedPh.toFixed(2)}`, 'H⁺ + OH⁻ → H₂O', '#0284c7');
      showToast('Burette Dispensed 1.0 mL', `Delivered: ${newDelivered} mL · pH ${computedPh.toFixed(2)}`, '💧');
    }
    setTimeout(() => setIsDispensing(false), 400);
  };

  // ── Bunsen Burner ──────────────────────────────────────────────────────────
  const handleToggleBurner = () => {
    const next = !isBurnerLit;
    setIsBurnerLit(next);
    const newTemp = next ? 82.5 : 25.0;
    setTemperature(newTemp);
    setIsSteaming(next);

    if (next) {
      sounds.playFlame();
      setIsBubbling(true);
      showToast('🔥 Bunsen Burner Ignited', 'Roaring flame active · Wire gauze glowing hot to 82.5 °C', '🔥');
    } else {
      setIsBubbling(isStirrerOn);
      showToast('Bunsen Burner Extinguished', 'Cooling back down to 25.0 °C', '❄️');
    }

    applyReactionState(beakerContents, next, newTemp, next ? 'Heating' : 'Cooling');
  };

  // ── Add Chemical with 3D Pouring Animation & Dose Volume ────────────────────
  const handleAddChemical = (chemKey) => {
    const reagentInfo = REAGENT_MAP[chemKey] || { full: chemKey, label: chemKey, color: '#38bdf8' };

    // Trigger dynamic 3D pouring animation!
    setPouringState({
      active: true,
      key: chemKey,
      name: reagentInfo.full || reagentInfo.label,
      formula: reagentInfo.label || chemKey,
      color: reagentInfo.color || '#38bdf8',
      isSolid: Boolean(reagentInfo.isSolid),
      isIndicator: Boolean(reagentInfo.isIndicator),
    });

    sounds.playPour();

    const updatedContents = [...beakerContents, chemKey];
    setBeakerContents(updatedContents);

    const levelInc = doseVolume === 1 ? 0.025 : doseVolume === 25 ? 0.16 : 0.08;
    setBeakerLevel(prev => Math.min(0.92, prev + levelInc));

    const massInc = doseVolume === 1 ? 1.05 : doseVolume === 25 ? 26.25 : 8.25;
    setScaleReading(prev => `${(parseFloat(prev) + massInc).toFixed(3)} g`);

    showToast(`Added ${reagentInfo.label}`, `${reagentInfo.full} (${doseVolume} mL)`, '🧪');

    applyReactionState(updatedContents, isBurnerLit, temperature, reagentInfo.full);
  };

  const handlePourFinish = () => {
    setPouringState(null);
  };

  // ── Equipment Handlers (One by One) ────────────────────────────────────────
  const handleToggleStirrer = () => {
    const next = !isStirrerOn;
    setIsStirrerOn(next);
    setIsBubbling(next || isBurnerLit);
    if (next) sounds.playBubble();
    showToast(
      next ? '🌀 Magnetic Stirrer ON' : 'Magnetic Stirrer OFF',
      next ? 'Vortex spinning at 800 RPM · Rapid uniform solute dispersion' : 'Stir bar stopped',
      '🌀'
    );
    addLog(
      next ? '🌀 Magnetic Stirrer Activated' : 'Magnetic Stirrer Stopped',
      next ? '800 RPM vortex created inside beaker.' : 'Vortex stopped.',
      '',
      '#38bdf8'
    );
  };

  const handleSwirlBeaker = () => {
    sounds.playPour();
    const vol = Math.round(beakerLevel * 250);
    showToast(
      '🔬 Reaction Beaker (250 mL)',
      `Vol: ${vol} mL · Temp: ${temperature.toFixed(1)} °C · pH: ${typeof phValue === 'number' ? phValue.toFixed(2) : phValue} · Solutes: ${beakerContents.length}`,
      '🔬'
    );
  };

  const handleSwirlFlask = () => {
    sounds.playPour();
    showToast(
      '🧪 Conical Flask (250 mL)',
      `Titrant: ${titrantDelivered} mL · Solution: ${hasReachedEndpoint ? 'Endpoint Pink (pH 8.24)' : 'Acidic / Colorless'}`,
      '🧪'
    );
  };

  const handleDipPH = () => {
    sounds.playDrip();
    const val = typeof phValue === 'number' ? phValue.toFixed(2) : phValue;
    const num = parseFloat(val);
    const nature = num < 6.8 ? 'Acidic' : num > 7.2 ? 'Alkaline' : 'Neutral';
    const hConc = Math.pow(10, -num).toExponential(2);
    showToast(
      `📡 Digital pH Meter: pH ${val}`,
      `Classification: ${nature} · [H⁺] = ${hConc} M`,
      '📡'
    );
    addLog('📡 pH Meter Measured', `Live reading: pH ${val} (${nature}) · [H⁺] = ${hConc} M`, '', '#10b981');
  };

  const handleTareScale = () => {
    sounds.playReset();
    if (scaleReading === '0.000 g') {
      const mass = (142.35 + beakerContents.length * 8.25 + beakerLevel * 100).toFixed(3);
      setScaleReading(`${mass} g`);
      showToast('⚖️ Analytical Balance', `Gross Mass: ${mass} g (Glassware + Contents)`, '⚖️');
    } else {
      setScaleReading('0.000 g');
      showToast('⚖️ Analytical Balance Tared', 'Tare zero calibrated to 0.000 g ± 0.001 g', '⚖️');
      addLog('⚖️ Balance Tared', 'Analytical precision balance set to 0.000 g.', '', '#10b981');
    }
  };

  const handleMeasureTemp = () => {
    sounds.playDrip();
    const state = temperature > 75 ? 'Boiling / Steaming' : temperature > 35 ? 'Warm / Exothermic' : 'Room Thermal Equilibrium';
    showToast(
      `🌡️ Thermometer: ${temperature.toFixed(1)} °C`,
      `Thermal state: ${state}`,
      '🌡️'
    );
    addLog('🌡️ Temperature Read', `Mercury column at ${temperature.toFixed(1)} °C (${state}).`, '', '#f97316');
  };

  const handleSeparateFunnel = () => {
    sounds.playPour();
    showToast(
      '⚗️ Separating Funnel',
      'Stopcock opened: lower dense aqueous phase drained cleanly.',
      '⚗️'
    );
    addLog('⚗️ Phase Extraction', 'Separating funnel drained lower phase.', '', '#38bdf8');
  };

  const handleRinse = () => {
    handleAddChemical('pure_water');
    showToast('💧 Deionized Wash Bottle', 'Rinsed with pure DI water · Solution diluted', '💧');
  };

  // ── Reset ───────────────────────────────────────────────────────────────────
  const handleResetLab = () => {
    sounds.playReset();
    setBeakerColor('#38bdf8'); setBeakerLevel(0.35);
    setFlaskColor('#e0f2fe'); setFlaskLevel(0.4);
    setIsBurnerLit(false); setIsDispensing(false); setIsBubbling(false);
    setIsSteaming(false); setIsGoldenRain(false); setIsStirrerOn(false);
    setPrecipitateType(null); setPouringState(null); setSafetyAlert(null);
    setPhValue(7.00); setTemperature(25.0); setScaleReading('142.350 g');
    setTitrantDelivered(0.0); setHasReachedEndpoint(false);
    setBeakerContents([]); setActiveReaction(null);
    showToast('🔄 Workbench Reset', 'All glassware rinsed, sensors calibrated, and safety logs cleared.', '🔄');
    addLog('🔄 Workbench Reset', 'All glassware rinsed, solutions disposed, and sensors calibrated.', '', '#0284c7');
  };

  const handleSelectEquipment = (name) => {
    const found = equipmentList.find(e => e.name.toLowerCase().includes(name.toLowerCase()));
    setInspectedItem(found || { name, category: 'Laboratory Apparatus', purpose: 'Standard lab equipment for chemical experiments.', precautions: 'Follow OSHA lab safety guidelines.' });
    setInspectorModalOpen(true);
  };

  // ── 360 Camera Controls ─────────────────────────────────────────────────────
  const rotateLeft90 = () => {
    const order = ['front', 'left', 'back', 'right'];
    const idx = order.indexOf(cameraPreset);
    const next = idx >= 0 ? order[(idx + 1) % order.length] : 'left';
    setCameraPreset(next);
  };

  const rotateRight90 = () => {
    const order = ['front', 'right', 'back', 'left'];
    const idx = order.indexOf(cameraPreset);
    const next = idx >= 0 ? order[(idx + 1) % order.length] : 'right';
    setCameraPreset(next);
  };

  const flip180 = () => {
    setCameraPreset(prev => prev === 'back' ? 'front' : 'back');
  };

  const steps = currentExperiment?.steps || [
    { stepNumber: 1, title: 'Calibrate Burette', instruction: 'Fill burette with standardized NaOH solution. Dispense drops into conical flask.', hint: 'Click the Burette or the Dispense button.' },
    { stepNumber: 2, title: 'Add Indicator', instruction: 'Add phenolphthalein indicator from the reagent shelf to the flask.', hint: 'Click the Indicator button.' },
    { stepNumber: 3, title: 'Titrate to Endpoint', instruction: 'Dispense NaOH drop by drop until persistent faint pink color appears (pH 8.24).', hint: 'Click "Dispense 1 mL" repeatedly.' }
  ];

  const filteredEquipment = equipmentList.filter(eq => {
    const matchesCat = selectedEqCategory === 'All' || eq.category === selectedEqCategory;
    const matchesSearch = eq.name.toLowerCase().includes(equipmentSearch.toLowerCase()) ||
                          (eq.purpose || '').toLowerCase().includes(equipmentSearch.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const phColor = phValue < 6.0 ? '#ef4444' : phValue > 8.0 ? '#3b82f6' : '#10b981';

  // ── Panel tabs ──────────────────────────────────────────────────────────────
  const PANELS = [
    { id: 'reactions', icon: <Zap size={14} />,         label: 'Reactions' },
    { id: 'reagents',  icon: <FlaskConical size={14} />, label: 'Reagents' },
    { id: 'rules',     icon: <BookOpen size={14} />,     label: 'Rules' },
    { id: 'steps',     icon: <FileText size={14} />,     label: 'Steps' },
    { id: 'log',       icon: <ClipboardList size={14} />, label: `Log (${reactionLogs.length})` },
    { id: 'equipment', icon: <Wrench size={14} />,       label: 'Apparatus' },
  ];

  // Quick reagents for bottom dock (Expanded 19-chemical palette)
  const QUICK_REAGENTS = [
    { key: 'hcl', label: '+ HCl', full: '0.1M Hydrochloric Acid', color: '#ef4444' },
    { key: 'h2so4', label: '+ H₂SO₄', full: '0.1M Sulfuric Acid', color: '#f87171' },
    { key: 'hno3', label: '+ HNO₃', full: '0.1M Nitric Acid', color: '#f43f5e' },
    { key: 'naoh', label: '+ NaOH', full: '0.1M Sodium Hydroxide', color: '#3b82f6' },
    { key: 'nh4oh', label: '+ NH₄OH', full: 'Aqueous Ammonia', color: '#06b6d4' },
    { key: 'cu_sulfate', label: '+ CuSO₄', full: 'Copper(II) Sulfate', color: '#0284c7' },
    { key: 'fe_chloride', label: '+ FeCl₃', full: 'Iron(III) Chloride', color: '#f59e0b' },
    { key: 'kscn', label: '+ KSCN', full: 'Potassium Thiocyanate', color: '#dc2626' },
    { key: 'lead_nitrate', label: '+ Pb(NO₃)₂', full: 'Lead(II) Nitrate', color: '#f1f5f9' },
    { key: 'potassium_iodide', label: '+ KI', full: 'Potassium Iodide', color: '#eab308' },
    { key: 'barium_chloride', label: '+ BaCl₂', full: 'Barium Chloride', color: '#94a3b8' },
    { key: 'silver_nitrate', label: '+ AgNO₃', full: 'Silver Nitrate', color: '#cbd5e1' },
    { key: 'nickel_sulfate', label: '+ NiSO₄', full: 'Nickel(II) Sulfate', color: '#10b981' },
    { key: 'zinc_metal', label: '+ Zn(s)', full: 'Zinc Metal Granules', color: '#94a3b8' },
    { key: 'calcium_carbonate', label: '+ CaCO₃(s)', full: 'Calcium Carbonate', color: '#e2e8f0' },
    { key: 'kmno4', label: '+ KMnO₄', full: 'Potassium Permanganate', color: '#8b5cf6' },
    { key: 'k2cr2o7', label: '+ K₂Cr₂O₇', full: 'Potassium Dichromate', color: '#ea580c' },
    { key: 'hydrogen_peroxide', label: '+ H₂O₂', full: 'Hydrogen Peroxide', color: '#38bdf8' },
    { key: 'phenolphthalein', label: '🌸 Phenolphthalein', full: 'Phenolphthalein Indicator', color: '#a855f7' },
  ];

  return (
    <div style={{
      display: 'flex',
      height: '100%',
      width: '100%',
      overflow: 'hidden',
      backgroundColor: '#080d1a',
      position: 'relative',
      userSelect: 'none'
    }}>

      {/* ── BACKDROP OVERLAY FOR MOBILE/TABLET DRAWER ─────────────────────── */}
      {isCompactViewport && sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.65)',
            backdropFilter: 'blur(3px)',
            zIndex: 40,
            transition: 'opacity 0.25s ease'
          }}
        />
      )}

      {/* ── LEFT EQUIPMENT & CONTROLS SIDEBAR ─────────────────────────────── */}
      <aside
        style={{
          width: isCompactViewport ? 'min(340px, 86vw)' : (sidebarOpen ? 'clamp(280px, 22vw, 340px)' : '0px'),
          minWidth: isCompactViewport ? 'unset' : (sidebarOpen ? '280px' : '0px'),
          maxWidth: isCompactViewport ? '340px' : (sidebarOpen ? '340px' : '0px'),
          position: isCompactViewport ? 'absolute' : 'relative',
          top: 0,
          bottom: 0,
          left: 0,
          zIndex: isCompactViewport ? 45 : 20,
          backgroundColor: '#0c1322',
          borderRight: sidebarOpen ? '1px solid rgba(255,255,255,0.08)' : 'none',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          transform: isCompactViewport ? (sidebarOpen ? 'translateX(0)' : 'translateX(-100%)') : 'none',
          boxShadow: isCompactViewport && sidebarOpen ? '10px 0 35px rgba(0,0,0,0.6)' : 'none'
        }}
      >
        {/* Sidebar Header with Collapse Button */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.65rem 0.85rem',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          backgroundColor: '#090e1a',
          flexShrink: 0
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{
              width: '26px', height: '26px', borderRadius: '6px',
              backgroundColor: 'rgba(56,189,248,0.15)', color: '#38bdf8',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <FlaskConical size={15} />
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#f1f5f9', letterSpacing: '0.02em' }}>
                Workbench Catalog
              </div>
              <div style={{ fontSize: '0.62rem', color: '#64748b' }}>
                Reagents, Equipment & Guides
              </div>
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            title="Collapse Sidebar"
            style={{
              padding: '0.35rem 0.5rem',
              borderRadius: '6px',
              border: '1px solid rgba(255,255,255,0.1)',
              backgroundColor: 'rgba(255,255,255,0.05)',
              color: '#94a3b8',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem',
              fontSize: '0.7rem',
              fontWeight: 600,
              transition: 'all 0.15s'
            }}
            onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = '#fff'; }}
            onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#94a3b8'; }}
          >
            <ChevronLeft size={14} />
            <span>Hide</span>
          </button>
        </div>

        {/* Pinned Tab Bar */}
        <div style={{
          display: 'flex',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          backgroundColor: '#090e1a',
          flexShrink: 0
        }}>
          {PANELS.map(p => {
            const isActive = activePanel === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setActivePanel(p.id)}
                style={{
                  flex: 1,
                  padding: '0.65rem 0.15rem',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.2rem',
                  backgroundColor: isActive ? '#141d30' : 'transparent',
                  color: isActive ? '#38bdf8' : '#64748b',
                  borderBottom: isActive ? '2px solid #38bdf8' : '2px solid transparent',
                  transition: 'all 0.18s ease',
                  fontSize: '0.62rem',
                  fontWeight: 700,
                  letterSpacing: '0.02em',
                  textTransform: 'uppercase'
                }}
              >
                {p.icon}
                <span>{p.label}</span>
              </button>
            );
          })}
        </div>

        {/* Independently Scrollable Panel Body */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '0.75rem',
          paddingBottom: '3.5rem',
          boxSizing: 'border-box'
        }}>

          {/* ── 1. INSTANT REACTIONS PANEL ─────────────────────────────────── */}
          {activePanel === 'reactions' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <div style={{
                fontSize: '0.68rem',
                color: '#64748b',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem'
              }}>
                <Zap size={12} color="#38bdf8" /> 1-Click Famous Color Reactions
              </div>

              {FEATURED_REACTIONS.map(r => (
                <div
                  key={r.id}
                  onClick={() => handleRunRecipe(r)}
                  style={{
                    padding: '0.65rem 0.75rem',
                    borderRadius: '9px',
                    backgroundColor: 'rgba(255,255,255,0.035)',
                    border: `1px solid ${r.color}35`,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.backgroundColor = `${r.color}15`;
                    e.currentTarget.style.borderColor = r.color;
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.035)';
                    e.currentTarget.style.borderColor = `${r.color}35`;
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.15rem' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#f1f5f9' }}>{r.title}</span>
                    <span style={{
                      width: '12px', height: '12px', borderRadius: '50%',
                      backgroundColor: r.color,
                      boxShadow: `0 0 8px ${r.color}`
                    }} />
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontFamily: 'monospace' }}>
                    {r.subtitle}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── 2. REAGENTS PANEL ───────────────────────────────────────────── */}
          {activePanel === 'reagents' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <div style={{
                fontSize: '0.68rem',
                color: '#64748b',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em'
              }}>
                🧪 Chemical Stock (Order-Agnostic)
              </div>

              {REAGENT_GROUPS.map(group => (
                <div key={group.label} style={{ borderRadius: '9px', border: '1px solid rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                  <div
                    onClick={() => setReagentGroupOpen(p => ({ ...p, [group.label]: !p[group.label] }))}
                    style={{
                      padding: '0.55rem 0.75rem', backgroundColor: 'rgba(255,255,255,0.03)',
                      cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                    }}
                  >
                    <span style={{ fontSize: '0.76rem', fontWeight: 700, color: group.color, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      {group.icon} {group.label}
                    </span>
                    <span style={{ fontSize: '0.68rem', color: '#64748b' }}>
                      {reagentGroupOpen[group.label] ? '▲' : '▼'}
                    </span>
                  </div>

                  {reagentGroupOpen[group.label] && (
                    <div style={{ padding: '0.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.35rem', backgroundColor: '#090d18' }}>
                      {group.reagents.map(r => {
                        const inBeaker = beakerContents.includes(r.key);
                        return (
                          <button
                            key={r.key}
                            onClick={() => handleAddChemical(r.key)}
                            title={r.full}
                            style={{
                              padding: '0.38rem 0.6rem',
                              borderRadius: '6px',
                              border: `1px solid ${inBeaker ? group.color : group.color + '44'}`,
                              backgroundColor: inBeaker ? `${group.color}25` : 'rgba(255,255,255,0.04)',
                              color: inBeaker ? group.color : '#e2e8f0',
                              fontSize: '0.72rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.3rem',
                              transition: 'all 0.15s'
                            }}
                            onMouseEnter={e => { e.currentTarget.style.backgroundColor = `${group.color}35`; }}
                            onMouseLeave={e => {
                              e.currentTarget.style.backgroundColor = inBeaker ? `${group.color}25` : 'rgba(255,255,255,0.04)';
                            }}
                          >
                            <span>{r.emoji}</span>
                            <span>{r.label}</span>
                            {inBeaker && <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: group.color }} />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}

              {/* Current contents badge list */}
              {beakerContents.length > 0 && (
                <div style={{
                  marginTop: '0.4rem',
                  padding: '0.6rem',
                  backgroundColor: 'rgba(56,189,248,0.08)',
                  borderRadius: '8px',
                  border: '1px solid rgba(56,189,248,0.2)'
                }}>
                  <div style={{ fontSize: '0.65rem', color: '#38bdf8', fontWeight: 800, textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                    Active Beaker ({beakerContents.length} Solutes)
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                    {beakerContents.map((c, i) => (
                      <span key={i} style={{
                        padding: '0.18rem 0.45rem',
                        backgroundColor: 'rgba(56,189,248,0.15)',
                        color: '#38bdf8',
                        borderRadius: '4px',
                        fontSize: '0.7rem',
                        fontWeight: 600
                      }}>
                        {REAGENT_MAP[c]?.label || c}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── 3. RULES & LAWS PANEL ───────────────────────────────────────── */}
          {activePanel === 'rules' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <div style={{
                fontSize: '0.68rem',
                color: '#64748b',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem'
              }}>
                <BookOpen size={12} color="#fde047" /> Governing Chemistry Laws
              </div>

              {CHEMISTRY_RULES_GUIDE.map((law, idx) => (
                <div
                  key={law.law}
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.035)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '8px',
                    padding: '0.65rem',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#fde047', marginBottom: '0.2rem' }}>
                    {idx + 1}. {law.law}
                  </div>
                  <div style={{
                    fontSize: '0.65rem',
                    fontFamily: 'monospace',
                    color: '#38bdf8',
                    backgroundColor: 'rgba(56,189,248,0.1)',
                    padding: '0.15rem 0.35rem',
                    borderRadius: '4px',
                    display: 'inline-block',
                    marginBottom: '0.35rem'
                  }}>
                    {law.formula}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#cbd5e1', lineHeight: 1.35, marginBottom: '0.35rem' }}>
                    {law.principle}
                  </div>
                  <div style={{
                    fontSize: '0.68rem',
                    color: '#94a3b8',
                    fontStyle: 'italic',
                    borderLeft: '2px solid rgba(56,189,248,0.4)',
                    paddingLeft: '0.4rem'
                  }}>
                    {law.labExample}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── 4. STEPS PANEL ─────────────────────────────────────────────── */}
          {activePanel === 'steps' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <div>
                <label style={{ fontSize: '0.68rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '0.3rem' }}>
                  Active Experiment
                </label>
                <select
                  className="form-select"
                  style={{
                    width: '100%',
                    backgroundColor: '#162032',
                    color: '#e2e8f0',
                    border: '1px solid #334155',
                    fontSize: '0.82rem',
                    padding: '0.45rem 0.6rem',
                    borderRadius: '6px'
                  }}
                  value={currentExperiment?._id || ''}
                  onChange={e => {
                    const found = experimentsList.find(x => x._id === e.target.value);
                    if (found) { setCurrentExperiment(found); handleResetLab(); setCurrentStepIndex(0); }
                  }}
                >
                  {experimentsList.map(e => <option key={e._id} value={e._id}>{e.title}</option>)}
                </select>
              </div>

              {steps.map((step, idx) => {
                const isCurrent = idx === currentStepIndex;
                return (
                  <div
                    key={idx}
                    onClick={() => setCurrentStepIndex(idx)}
                    style={{
                      padding: '0.75rem',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      backgroundColor: isCurrent ? 'rgba(56,189,248,0.12)' : 'rgba(255,255,255,0.035)',
                      border: `1px solid ${isCurrent ? 'rgba(56,189,248,0.45)' : 'rgba(255,255,255,0.06)'}`,
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.25rem' }}>
                      <div style={{
                        width: '22px', height: '22px', borderRadius: '50%', flexShrink: 0,
                        backgroundColor: isCurrent ? '#38bdf8' : '#334155',
                        color: isCurrent ? '#080d1a' : '#94a3b8',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.7rem', fontWeight: 800
                      }}>
                        {idx + 1}
                      </div>
                      <span style={{ fontSize: '0.82rem', fontWeight: 700, color: isCurrent ? '#38bdf8' : '#e2e8f0' }}>
                        {step.title}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: '#94a3b8', lineHeight: 1.45, margin: 0 }}>
                      {step.instruction}
                    </p>
                    {step.hint && (
                      <div style={{ marginTop: '0.35rem', fontSize: '0.7rem', color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Info size={12} /> {step.hint}
                      </div>
                    )}
                  </div>
                );
              })}

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.2rem' }}>
                <button
                  disabled={currentStepIndex === 0}
                  onClick={() => setCurrentStepIndex(p => Math.max(0, p - 1))}
                  className="btn btn-outline btn-sm"
                  style={{ flex: 1, opacity: currentStepIndex === 0 ? 0.4 : 1, fontSize: '0.76rem' }}
                >
                  ← Prev
                </button>
                <button
                  disabled={currentStepIndex === steps.length - 1}
                  onClick={() => setCurrentStepIndex(p => Math.min(steps.length - 1, p + 1))}
                  className="btn btn-secondary btn-sm"
                  style={{ flex: 1, opacity: currentStepIndex === steps.length - 1 ? 0.4 : 1, fontSize: '0.76rem' }}
                >
                  Next →
                </button>
              </div>
            </div>
          )}

          {/* ── 4. LOG PANEL ───────────────────────────────────────────────── */}
          {activePanel === 'log' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                <span style={{ fontSize: '0.68rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Live Reaction Journal
                </span>
                <button
                  onClick={() => setReactionLogs([reactionLogs[reactionLogs.length - 1]])}
                  style={{ fontSize: '0.65rem', color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700 }}
                >
                  Clear Logs
                </button>
              </div>
              {reactionLogs.map((log, idx) => (
                <div key={idx} style={{
                  padding: '0.55rem 0.7rem', borderRadius: '7px',
                  backgroundColor: 'rgba(255,255,255,0.035)',
                  borderLeft: `3px solid ${log.color || '#38bdf8'}`,
                  fontSize: '0.76rem'
                }}>
                  <div style={{ fontSize: '0.62rem', color: '#475569', marginBottom: '0.15rem' }}>{log.time}</div>
                  <div style={{ fontWeight: 700, color: '#e2e8f0', marginBottom: '0.12rem' }}>{log.action}</div>
                  {log.equation && (
                    <div style={{ fontFamily: 'monospace', fontSize: '0.7rem', color: log.color || '#38bdf8', marginBottom: '0.12rem' }}>
                      {log.equation}
                    </div>
                  )}
                  <div style={{ color: '#94a3b8', lineHeight: 1.35 }}>{log.observation}</div>
                </div>
              ))}
            </div>
          )}

          {/* ── 5. EQUIPMENT PANEL ─────────────────────────────────────────── */}
          {activePanel === 'equipment' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {/* Sticky Search and Filter Controls */}
              <div style={{
                position: 'sticky',
                top: 0,
                zIndex: 5,
                backgroundColor: '#0c1322',
                paddingBottom: '0.45rem',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.4rem'
              }}>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    placeholder="Search laboratory equipment..."
                    value={equipmentSearch}
                    onChange={e => setEquipmentSearch(e.target.value)}
                    className="form-input"
                    style={{
                      paddingLeft: '2rem',
                      backgroundColor: '#162032',
                      color: '#e2e8f0',
                      border: '1px solid #334155',
                      fontSize: '0.78rem',
                      padding: '0.4rem 0.5rem 0.4rem 2rem',
                      borderRadius: '6px'
                    }}
                  />
                  <Search size={13} color="#64748b" style={{ position: 'absolute', left: '0.6rem', top: '50%', transform: 'translateY(-50%)' }} />
                </div>
                <select
                  className="form-select"
                  value={selectedEqCategory}
                  onChange={e => setSelectedEqCategory(e.target.value)}
                  style={{
                    backgroundColor: '#162032',
                    color: '#e2e8f0',
                    border: '1px solid #334155',
                    fontSize: '0.78rem',
                    padding: '0.4rem 0.5rem',
                    borderRadius: '6px'
                  }}
                >
                  <option value="All">All Categories ({equipmentList.length})</option>
                  <option value="Glassware">Glassware</option>
                  <option value="Heating & Support">Heating & Support</option>
                  <option value="Measurement & Sensors">Measurement & Sensors</option>
                  <option value="Handling & Transfer">Handling & Transfer</option>
                  <option value="Safety & Protection">Safety & Protection</option>
                  <option value="General Laboratory">General Laboratory</option>
                </select>
              </div>

              {/* Independently Scrollable Equipment Cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {filteredEquipment.slice(0, 35).map(eq => {
                  const catColor = EQ_CATEGORY_COLORS[eq.category] || '#38bdf8';
                  return (
                    <div
                      key={eq._id || eq.name}
                      onClick={() => { setInspectedItem(eq); setInspectorModalOpen(true); }}
                      style={{
                        padding: '0.65rem 0.75rem',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        backgroundColor: 'rgba(255,255,255,0.035)',
                        border: '1px solid rgba(255,255,255,0.07)',
                        transition: 'all 0.18s ease'
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.backgroundColor = 'rgba(56,189,248,0.09)';
                        e.currentTarget.style.borderColor = 'rgba(56,189,248,0.4)';
                        e.currentTarget.style.transform = 'translateY(-1px)';
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.035)';
                        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)';
                        e.currentTarget.style.transform = 'translateY(0)';
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f1f5f9' }}>{eq.name}</span>
                        <span style={{
                          fontSize: '0.62rem',
                          color: catColor,
                          backgroundColor: `${catColor}18`,
                          border: `1px solid ${catColor}35`,
                          padding: '0.12rem 0.35rem',
                          borderRadius: '4px',
                          fontWeight: 700
                        }}>
                          {eq.category?.split(' ')[0]}
                        </span>
                      </div>
                      <div style={{
                        fontSize: '0.71rem',
                        color: '#94a3b8',
                        lineHeight: 1.35,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}>
                        {eq.purpose || 'Standard laboratory apparatus for chemistry research.'}
                      </div>
                    </div>
                  );
                })}
                {filteredEquipment.length === 0 && (
                  <div style={{ textAlign: 'center', color: '#64748b', padding: '2rem 0', fontSize: '0.82rem' }}>
                    No equipment matching your criteria.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ── MAIN 3D WORKBENCH VIEWPORT ──────────────────────────────────────── */}
      <main style={{
        flex: 1,
        position: 'relative',
        overflow: 'hidden',
        height: '100%',
        display: 'flex',
        flexDirection: 'column'
      }}>

        {/* 3D WebGL Canvas */}
        <Lab3DScene
          beakerColor={beakerColor}
          beakerLevel={beakerLevel}
          flaskColor={flaskColor}
          flaskLevel={flaskLevel}
          isBurnerLit={isBurnerLit}
          isDispensing={isDispensing}
          isBubbling={isBubbling}
          isSteaming={isSteaming}
          isGoldenRain={isGoldenRain}
          isStirrerOn={isStirrerOn}
          precipitateType={precipitateType}
          pouringState={pouringState}
          onPourFinish={handlePourFinish}
          phReading={typeof phValue === 'number' ? phValue.toFixed(2) : String(phValue)}
          temperature={typeof temperature === 'number' ? temperature : 25}
          scaleReading={scaleReading}
          autoRotate={autoRotate}
          cameraPreset={cameraPreset}
          onSelectEquipment={handleSelectEquipment}
          onToggleBurner={handleToggleBurner}
          onDispense={handleDispenseTitrant}
          onSwirlFlask={handleSwirlFlask}
          onToggleStirrer={handleToggleStirrer}
          onSwirlBeaker={handleSwirlBeaker}
          onSeparateFunnel={handleSeparateFunnel}
          onDipPH={handleDipPH}
          onTareScale={handleTareScale}
          onMeasureTemp={handleMeasureTemp}
          onRinse={handleRinse}
          onAddChemical={handleAddChemical}
        />

        {/* ── TOP HUD NAVIGATION BAR ────────────────────────────────────────── */}
        <div style={{
          position: 'absolute',
          top: '0.65rem',
          left: '0.65rem',
          right: '0.65rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.5rem',
          pointerEvents: 'none',
          zIndex: 25
        }}>
          {/* Left Navigation & Sidebar Toggle */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', pointerEvents: 'auto', flexWrap: 'wrap' }}>
            <Link
              to={getDashboardRoute()}
              className="btn btn-secondary btn-sm"
              style={{
                backgroundColor: 'rgba(12,19,34,0.88)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: '#e2e8f0',
                padding: '0.35rem 0.65rem',
                fontSize: '0.76rem'
              }}
            >
              <ArrowLeft size={13} /> Back
            </Link>

            {/* Sidebar toggle button */}
            <button
              onClick={() => setSidebarOpen(prev => !prev)}
              title={sidebarOpen ? 'Hide Catalog' : 'Show Catalog'}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.35rem 0.65rem',
                borderRadius: '8px',
                border: '1px solid rgba(56,189,248,0.3)',
                backgroundColor: sidebarOpen ? 'rgba(56,189,248,0.15)' : 'rgba(12,19,34,0.88)',
                backdropFilter: 'blur(10px)',
                color: '#38bdf8',
                fontSize: '0.76rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {sidebarOpen ? <PanelLeftClose size={14} /> : <PanelLeftOpen size={14} />}
              <span className="hidden-mobile">Catalog</span>
            </button>

            <div style={{
              padding: '0.35rem 0.75rem',
              borderRadius: '8px',
              backgroundColor: 'rgba(12,19,34,0.88)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(56,189,248,0.25)',
              color: '#38bdf8',
              fontSize: '0.76rem',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem'
            }}>
              <Sparkles size={13} /> 3D Chemistry Workbench
            </div>
          </div>

          {/* Right quick tools: Fullscreen, Sound, Periodic Table, Reset */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', pointerEvents: 'auto' }}>
            <button
              onClick={handleToggleFullscreen}
              title={labFullscreen ? 'Exit 100% full screen mode' : 'Fit 100% laptop screen (hide website navbar)'}
              style={{
                padding: '0.35rem 0.65rem',
                borderRadius: '8px',
                border: '1px solid rgba(16,185,129,0.35)',
                backgroundColor: 'rgba(12,19,34,0.88)',
                backdropFilter: 'blur(10px)',
                color: '#6ee7b7',
                fontSize: '0.74rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem',
                transition: 'all 0.15s'
              }}
            >
              {labFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
              <span className="hidden-mobile">{labFullscreen ? 'Normal' : 'Fullscreen'}</span>
            </button>

            <button
              onClick={() => setIsMuted(prev => !prev)}
              title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
              style={{
                padding: '0.35rem 0.55rem',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.12)',
                backgroundColor: 'rgba(12,19,34,0.88)',
                backdropFilter: 'blur(10px)',
                color: isMuted ? '#94a3b8' : '#38bdf8',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center'
              }}
            >
              {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>

            <button
              onClick={() => setPeriodicTableOpen(true)}
              style={{
                padding: '0.35rem 0.65rem',
                borderRadius: '8px',
                border: '1px solid rgba(139,92,246,0.35)',
                backgroundColor: 'rgba(12,19,34,0.88)',
                backdropFilter: 'blur(10px)',
                color: '#c4b5fd',
                fontSize: '0.74rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem'
              }}
            >
              <Atom size={13} /> <span className="hidden-mobile">Periodic Table</span>
            </button>

            <button
              onClick={() => setRulesModalOpen(true)}
              title="Open Fundamental Chemistry Laws & Safety Rules Guide"
              style={{
                padding: '0.35rem 0.65rem',
                borderRadius: '8px',
                border: '1px solid rgba(234,179,8,0.4)',
                backgroundColor: 'rgba(12,19,34,0.88)',
                backdropFilter: 'blur(10px)',
                color: '#fde047',
                fontSize: '0.74rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem'
              }}
            >
              <BookOpen size={13} /> <span className="hidden-mobile">Rules & Laws</span>
            </button>

            <button
              onClick={handleResetLab}
              style={{
                padding: '0.35rem 0.65rem',
                borderRadius: '8px',
                border: '1px solid rgba(239,68,68,0.35)',
                backgroundColor: 'rgba(12,19,34,0.88)',
                backdropFilter: 'blur(10px)',
                color: '#fca5a5',
                fontSize: '0.74rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem'
              }}
            >
              <RotateCcw size={13} /> <span className="hidden-mobile">Reset</span>
            </button>
          </div>
        </div>

        {/* ── COMPACT FLOATING CAMERA TOOLBAR (Top Left) ────────────────────── */}
        <div style={{
          position: 'absolute',
          top: '3.4rem',
          left: '0.65rem',
          zIndex: 20,
          backgroundColor: 'rgba(10,16,30,0.88)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '10px',
          padding: '0.3rem 0.45rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.3rem',
          maxWidth: 'min(460px, 92vw)',
          boxShadow: '0 4px 18px rgba(0,0,0,0.4)',
          transition: 'all 0.2s'
        }}>
          {/* Auto-Rotate Toggle */}
          <button
            onClick={() => setAutoRotate(prev => !prev)}
            title="Toggle Continuous 360° Orbit"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem',
              padding: '0.25rem 0.55rem',
              borderRadius: '6px',
              border: autoRotate ? '1px solid #10b981' : '1px solid rgba(255,255,255,0.1)',
              backgroundColor: autoRotate ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.04)',
              color: autoRotate ? '#10b981' : '#cbd5e1',
              fontSize: '0.7rem',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            <Compass size={13} className={autoRotate ? 'animate-spin' : ''} />
            <span className="hidden-compact">{autoRotate ? 'Rotating' : '360°'}</span>
          </button>

          {/* Quick Turn Buttons */}
          <button
            onClick={rotateLeft90}
            title="Turn 90° Left"
            style={{
              padding: '0.25rem 0.4rem',
              borderRadius: '5px',
              border: '1px solid rgba(255,255,255,0.1)',
              backgroundColor: 'rgba(255,255,255,0.04)',
              color: '#38bdf8',
              fontSize: '0.68rem',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            ↺ 90°
          </button>
          <button
            onClick={rotateRight90}
            title="Turn 90° Right"
            style={{
              padding: '0.25rem 0.4rem',
              borderRadius: '5px',
              border: '1px solid rgba(255,255,255,0.1)',
              backgroundColor: 'rgba(255,255,255,0.04)',
              color: '#38bdf8',
              fontSize: '0.68rem',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            ↻ 90°
          </button>

          <div style={{ width: '1px', height: '16px', backgroundColor: 'rgba(255,255,255,0.12)' }} />

          {/* Camera View Presets */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', overflowX: 'auto' }}>
            {[
              { id: 'front',     label: 'Overview' },
              { id: 'beaker',    label: '🔬 Beaker' },
              { id: 'titration', label: '🧪 Titration' },
              { id: 'burner',    label: '🔥 Burner' },
              { id: 'shelf',     label: '📚 Shelves' },
              { id: 'solids',    label: '🪨 Solids' },
              { id: 'droppers',  label: '💧 Droppers' },
              { id: 'top',       label: '🔝 Top' },
            ].map(view => {
              const isSelected = cameraPreset === view.id;
              return (
                <button
                  key={view.id}
                  onClick={() => setCameraPreset(view.id)}
                  style={{
                    padding: '0.25rem 0.5rem',
                    borderRadius: '5px',
                    border: isSelected ? '1px solid #38bdf8' : '1px solid transparent',
                    cursor: 'pointer',
                    backgroundColor: isSelected ? '#0284c7' : 'rgba(255,255,255,0.04)',
                    color: isSelected ? '#ffffff' : '#94a3b8',
                    fontSize: '0.68rem',
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s'
                  }}
                >
                  {view.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── COLLAPSIBLE SENSORS & READINGS PANEL (Top Right) ──────────────── */}
        <div style={{
          position: 'absolute',
          top: '3.4rem',
          right: '0.65rem',
          zIndex: 20
        }}>
          {sensorsOpen ? (
            /* Expanded Sensors Card */
            <div style={{
              backgroundColor: 'rgba(10,16,30,0.92)',
              backdropFilter: 'blur(14px)',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '11px',
              padding: '0.65rem 0.8rem',
              width: '210px',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.45rem',
              boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
              animation: 'sensorsFade 0.2s ease'
            }}>
              {/* Header with Collapse toggle */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.64rem', color: '#64748b', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981' }} />
                  Telemetry
                </span>
                <button
                  onClick={() => setSensorsOpen(false)}
                  title="Collapse Sensor Telemetry"
                  style={{
                    background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', padding: '0.1rem 0.25rem', borderRadius: '4px'
                  }}
                  onMouseEnter={e => e.currentTarget.style.color = '#fff'}
                  onMouseLeave={e => e.currentTarget.style.color = '#94a3b8'}
                >
                  <ChevronUp size={14} />
                </button>
              </div>

              {/* pH Level */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.73rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Atom size={12} color="#38bdf8" /> pH Level
                </span>
                <span style={{ fontSize: '0.95rem', fontWeight: 800, fontFamily: 'monospace', color: phColor }}>
                  {typeof phValue === 'number' ? phValue.toFixed(2) : phValue}
                </span>
              </div>

              {/* Mini pH gradient bar */}
              <div style={{ height: '4px', borderRadius: '2px', backgroundColor: '#1e293b', overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: `${Math.min(100, Math.max(0, (phValue / 14) * 100))}%`,
                  background: 'linear-gradient(90deg, #ef4444, #eab308, #10b981, #3b82f6)',
                  transition: 'width 0.3s ease'
                }} />
              </div>

              {/* Temperature */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.73rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Thermometer size={12} color="#f97316" /> Temp
                </span>
                <span style={{ fontSize: '0.88rem', fontWeight: 800, fontFamily: 'monospace', color: temperature > 50 ? '#f97316' : '#e2e8f0' }}>
                  {typeof temperature === 'number' ? temperature.toFixed(1) : temperature} °C
                </span>
              </div>

              {/* Beaker Volume */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.73rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Droplets size={12} color="#38bdf8" /> Beaker Vol
                </span>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, fontFamily: 'monospace', color: '#e2e8f0' }}>
                  {Math.round(beakerLevel * 250)} mL
                </span>
              </div>

              {/* Analytical Balance */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.71rem', color: '#64748b' }}>Balance</span>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#10b981', fontFamily: 'monospace' }}>
                  {scaleReading}
                </span>
              </div>

              {/* Titration Status Badge if active */}
              {titrantDelivered > 0 && (
                <div style={{
                  backgroundColor: hasReachedEndpoint ? 'rgba(244,63,94,0.18)' : 'rgba(56,189,248,0.12)',
                  border: `1px solid ${hasReachedEndpoint ? 'rgba(244,63,94,0.4)' : 'rgba(56,189,248,0.25)'}`,
                  borderRadius: '5px',
                  padding: '0.25rem 0.4rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.68rem',
                  color: hasReachedEndpoint ? '#f43f5e' : '#38bdf8',
                  fontWeight: 700
                }}>
                  <span>NaOH Delivered:</span>
                  <span>{titrantDelivered} mL</span>
                </div>
              )}
            </div>
          ) : (
            /* Collapsed Telemetry Pill (Takes minimal space, never blocks view) */
            <button
              onClick={() => setSensorsOpen(true)}
              title="Click to view all sensor readings"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.35rem 0.75rem',
                borderRadius: '50px',
                border: '1px solid rgba(56,189,248,0.3)',
                backgroundColor: 'rgba(10,16,30,0.9)',
                backdropFilter: 'blur(10px)',
                color: '#e2e8f0',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
                transition: 'all 0.15s'
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = '#38bdf8'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(56,189,248,0.3)'}
            >
              <span style={{ color: phColor, display: 'flex', alignItems: 'center', gap: '0.2rem', fontFamily: 'monospace' }}>
                <Atom size={12} /> pH {typeof phValue === 'number' ? phValue.toFixed(2) : phValue}
              </span>
              <span style={{ width: '1px', height: '12px', backgroundColor: 'rgba(255,255,255,0.15)' }} />
              <span style={{ color: temperature > 50 ? '#f97316' : '#94a3b8', fontFamily: 'monospace' }}>
                {typeof temperature === 'number' ? temperature.toFixed(1) : temperature}°C
              </span>
              <ChevronDown size={13} color="#38bdf8" />
            </button>
          )}
        </div>

        {/* ── INTERACTION TOAST NOTIFICATION ───────────────────────────────── */}
        {equipmentToast && (
          <div style={{
            position: 'absolute',
            top: '4.2rem',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 35,
            backgroundColor: 'rgba(10,16,30,0.94)',
            backdropFilter: 'blur(14px)',
            border: '1px solid rgba(56,189,248,0.45)',
            borderRadius: '9px',
            padding: '0.45rem 0.95rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.55rem',
            boxShadow: '0 8px 28px rgba(0,0,0,0.6)',
            animation: 'toastSlideDown 0.22s ease'
          }}>
            <span style={{ fontSize: '1.05rem' }}>{equipmentToast.icon}</span>
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#f1f5f9' }}>{equipmentToast.title}</div>
              <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{equipmentToast.subtitle}</div>
            </div>
          </div>
        )}

        {/* ── ACTIVE REACTION BANNER (Scientific Reaction HUD) ──────────────── */}
        {activeReaction && (
          <div style={{
            position: 'absolute',
            top: '3.3rem',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 22,
            maxWidth: 'min(580px, 92vw)',
            width: 'max-content',
            backgroundColor: 'rgba(10,16,30,0.96)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(56,189,248,0.45)',
            borderRadius: '12px',
            padding: '0.65rem 0.95rem',
            boxShadow: '0 8px 32px rgba(0,0,0,0.7), 0 0 20px rgba(56,189,248,0.2)',
            animation: 'bannerSlideDown 0.22s ease'
          }}>
            {/* Header: Title, Reaction Type Badge, Enthalpy Badge, Close Button */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.35rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.62rem', color: '#38bdf8', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', backgroundColor: 'rgba(56,189,248,0.15)', padding: '2px 6px', borderRadius: '4px' }}>
                  ⚗️ {activeReaction.reactionType || 'Chemical Reaction'}
                </span>
                <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#f1f5f9' }}>
                  {activeReaction.title}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                {activeReaction.enthalpy && (
                  <span style={{
                    fontSize: '0.62rem',
                    fontWeight: 700,
                    padding: '2px 6px',
                    borderRadius: '4px',
                    backgroundColor: activeReaction.enthalpy.includes('Exothermic') ? 'rgba(239,68,68,0.18)' : 'rgba(56,189,248,0.18)',
                    color: activeReaction.enthalpy.includes('Exothermic') ? '#f87171' : '#38bdf8',
                    border: `1px solid ${activeReaction.enthalpy.includes('Exothermic') ? 'rgba(239,68,68,0.35)' : 'rgba(56,189,248,0.35)'}`
                  }}>
                    ΔH: {activeReaction.enthalpy}
                  </span>
                )}
                <button
                  onClick={() => setActiveReaction(null)}
                  title="Dismiss reaction banner"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#64748b',
                    cursor: 'pointer',
                    padding: '0.1rem'
                  }}
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            {/* Molecular Balanced Equation */}
            <div style={{
              fontFamily: 'monospace',
              fontSize: '0.74rem',
              color: '#38bdf8',
              fontWeight: 700,
              backgroundColor: 'rgba(56,189,248,0.1)',
              border: '1px solid rgba(56,189,248,0.2)',
              padding: '0.25rem 0.5rem',
              borderRadius: '6px',
              textAlign: 'center',
              marginBottom: '0.35rem',
              wordBreak: 'break-all'
            }}>
              {activeReaction.equation}
            </div>

            {/* Net Ionic Equation & Spectator Ions if present */}
            {activeReaction.netIonic && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
                fontSize: '0.66rem',
                backgroundColor: 'rgba(255,255,255,0.03)',
                padding: '0.2rem 0.45rem',
                borderRadius: '4px',
                marginBottom: '0.3rem',
                fontFamily: 'monospace'
              }}>
                <span style={{ color: '#a78bfa' }}>
                  <strong>Net Ionic:</strong> {activeReaction.netIonic}
                </span>
                {activeReaction.spectatorIons && activeReaction.spectatorIons.length > 0 && (
                  <span style={{ color: '#94a3b8' }}>
                    Spectators: {activeReaction.spectatorIons.join(', ')}
                  </span>
                )}
              </div>
            )}

            {/* Governed Chemistry Law */}
            {activeReaction.chemistryLaw && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.65rem',
                color: '#fde047',
                marginBottom: '0.25rem'
              }}>
                <span style={{ fontWeight: 800 }}>⚖️ Governed by:</span>
                <span>{activeReaction.chemistryLaw}</span>
              </div>
            )}

            {/* Qualitative Observation */}
            <div style={{ fontSize: '0.68rem', color: '#cbd5e1', lineHeight: 1.35 }}>
              {activeReaction.observation}
            </div>
          </div>
        )}

        {/* ── COMPACT BOTTOM EXPERIMENT CONTROL DOCK ────────────────────────── */}
        <div style={{
          position: 'absolute',
          bottom: '0.85rem',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 20,
          maxWidth: 'min(94vw, 860px)',
          width: 'max-content',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.35rem',
          pointerEvents: 'none'
        }}>
          {dockCollapsed ? (
            /* Minimized Dock Button */
            <button
              onClick={() => setDockCollapsed(false)}
              style={{
                pointerEvents: 'auto',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.45rem 1.1rem',
                borderRadius: '50px',
                border: '1px solid rgba(56,189,248,0.4)',
                backgroundColor: 'rgba(10,16,30,0.92)',
                backdropFilter: 'blur(16px)',
                color: '#38bdf8',
                fontSize: '0.76rem',
                fontWeight: 700,
                boxShadow: '0 6px 20px rgba(0,0,0,0.6)',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.04)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
            >
              <Zap size={14} />
              <span>Experiment Controls</span>
              <ChevronUp size={14} />
            </button>
          ) : (
            /* Full Compact Engineered Dock */
            <div style={{
              pointerEvents: 'auto',
              backgroundColor: 'rgba(10,16,30,0.92)',
              backdropFilter: 'blur(16px)',
              border: '1px solid rgba(255,255,255,0.13)',
              borderRadius: '16px',
              padding: '0.5rem 0.85rem',
              boxShadow: '0 12px 36px rgba(0,0,0,0.65)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.45rem',
              maxWidth: '100%'
            }}>
              {/* Dock Top Sub-bar: Solution swatch, Reagent toggle & Dock Collapse */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
                borderBottom: quickReagentsOpen ? '1px solid rgba(255,255,255,0.08)' : 'none',
                paddingBottom: quickReagentsOpen ? '0.35rem' : '0'
              }}>
                {/* Integrated Beaker Solution Color Indicator */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <div style={{
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    backgroundColor: beakerColor,
                    boxShadow: `0 0 10px ${beakerColor}`,
                    border: '1.5px solid rgba(255,255,255,0.4)',
                    flexShrink: 0
                  }} />
                  <span style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600 }}>
                    Soln: <span style={{ fontFamily: 'monospace', color: '#e2e8f0', fontWeight: 700 }}>{beakerColor.toUpperCase()}</span> ({Math.round(beakerLevel * 250)}mL)
                  </span>
                </div>

                {/* Aliquot Volume Selector */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.2rem',
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  borderRadius: '50px',
                  padding: '0.15rem 0.35rem',
                  border: '1px solid rgba(255,255,255,0.08)'
                }}>
                  <span style={{ fontSize: '0.62rem', color: '#64748b', fontWeight: 700, paddingLeft: '0.2rem' }}>Dose:</span>
                  {[
                    { val: 1, label: '1 mL' },
                    { val: 10, label: '10 mL' },
                    { val: 25, label: '25 mL' }
                  ].map(d => (
                    <button
                      key={d.val}
                      onClick={() => setDoseVolume(d.val)}
                      style={{
                        padding: '0.12rem 0.45rem',
                        borderRadius: '50px',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.62rem',
                        fontWeight: 700,
                        backgroundColor: doseVolume === d.val ? '#0284c7' : 'transparent',
                        color: doseVolume === d.val ? '#ffffff' : '#94a3b8',
                        transition: 'all 0.15s'
                      }}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>

                {/* Quick Reagent Strip Toggle */}
                <button
                  onClick={() => setQuickReagentsOpen(p => !p)}
                  style={{
                    background: quickReagentsOpen ? 'rgba(56,189,248,0.15)' : 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(56,189,248,0.25)',
                    borderRadius: '50px',
                    padding: '0.2rem 0.55rem',
                    color: '#38bdf8',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem'
                  }}
                >
                  <span>🧪 Quick Reagents</span>
                  {quickReagentsOpen ? <ChevronDown size={12} /> : <ChevronUp size={12} />}
                </button>

                {/* Dock Minimize Button */}
                <button
                  onClick={() => setDockCollapsed(true)}
                  title="Minimize experiment controls"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#64748b',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.2rem',
                    fontSize: '0.66rem',
                    fontWeight: 600,
                    padding: '0.15rem 0.35rem',
                    borderRadius: '4px'
                  }}
                  onMouseEnter={e => e.currentTarget.style.color = '#fff'}
                  onMouseLeave={e => e.currentTarget.style.color = '#64748b'}
                >
                  <span>Hide</span>
                  <ChevronDown size={13} />
                </button>
              </div>

              {/* Collapsible Quick Reagents Row */}
              {quickReagentsOpen && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  padding: '0.1rem 0'
                }}>
                  {QUICK_REAGENTS.map(q => {
                    const inBeaker = beakerContents.includes(q.key);
                    return (
                      <button
                        key={q.key}
                        onClick={() => handleAddChemical(q.key)}
                        title={q.full}
                        style={{
                          padding: '0.28rem 0.55rem',
                          borderRadius: '50px',
                          border: `1px solid ${q.color}${inBeaker ? 'aa' : '44'}`,
                          background: inBeaker ? `${q.color}28` : `${q.color}12`,
                          color: q.color,
                          fontSize: '0.71rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          transition: 'all 0.15s'
                        }}
                        onMouseEnter={e => {
                          e.currentTarget.style.background = `${q.color}35`;
                          e.currentTarget.style.transform = 'scale(1.05)';
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.background = inBeaker ? `${q.color}28` : `${q.color}12`;
                          e.currentTarget.style.transform = 'scale(1)';
                        }}
                      >
                        <span>{q.label}</span>
                        {inBeaker && <span style={{ width: '4px', height: '4px', borderRadius: '50%', backgroundColor: q.color }} />}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Primary Action Buttons Row */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                flexWrap: 'wrap',
                justifyContent: 'center'
              }}>
                {/* 1. Dispense 1 mL (Primary Action) */}
                <button
                  onClick={handleDispenseTitrant}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.42rem 0.85rem',
                    borderRadius: '50px',
                    border: 'none',
                    cursor: 'pointer',
                    background: 'linear-gradient(135deg, #0284c7, #0ea5e9)',
                    color: '#ffffff',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    boxShadow: '0 3px 10px rgba(2,132,199,0.4)',
                    transition: 'all 0.18s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.04)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                >
                  <Droplets size={14} />
                  <span>Dispense 1 mL</span>
                  {titrantDelivered > 0 && (
                    <span style={{
                      backgroundColor: 'rgba(0,0,0,0.25)',
                      padding: '0.1rem 0.35rem',
                      borderRadius: '50px',
                      fontSize: '0.65rem'
                    }}>
                      {titrantDelivered}mL
                    </span>
                  )}
                </button>

                {/* 2. Bunsen Burner */}
                <button
                  onClick={handleToggleBurner}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.42rem 0.85rem',
                    borderRadius: '50px',
                    border: 'none',
                    cursor: 'pointer',
                    background: isBurnerLit
                      ? 'linear-gradient(135deg, #dc2626, #ef4444)'
                      : 'linear-gradient(135deg, #283548, #3b4d66)',
                    color: '#ffffff',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    boxShadow: isBurnerLit ? '0 3px 12px rgba(220,38,38,0.45)' : 'none',
                    transition: 'all 0.18s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.04)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                >
                  <Flame size={14} />
                  <span>{isBurnerLit ? '🔥 Extinguish' : 'Ignite Burner'}</span>
                </button>

                {/* 3. Magnetic Stirrer */}
                <button
                  onClick={handleToggleStirrer}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.4rem 0.75rem',
                    borderRadius: '50px',
                    border: isStirrerOn ? '1px solid #10b981' : '1px solid rgba(255,255,255,0.12)',
                    backgroundColor: isStirrerOn ? 'rgba(16,185,129,0.22)' : 'rgba(255,255,255,0.05)',
                    color: isStirrerOn ? '#10b981' : '#e2e8f0',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.18s'
                  }}
                >
                  <RotateCw size={13} className={isStirrerOn ? 'animate-spin' : ''} />
                  <span>{isStirrerOn ? 'Stirrer ON' : 'Stirrer OFF'}</span>
                </button>

                {/* 4. Wash Bottle Rinse */}
                <button
                  onClick={handleRinse}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.4rem 0.75rem',
                    borderRadius: '50px',
                    border: '1px solid rgba(56,189,248,0.3)',
                    background: 'rgba(56,189,248,0.12)',
                    color: '#38bdf8',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.18s'
                  }}
                >
                  <Droplets size={13} />
                  <span>Rinse DI</span>
                </button>

                {/* 5. Tare Scale (Quick Action) */}
                <button
                  onClick={handleTareScale}
                  title="Tare analytical balance"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    padding: '0.4rem 0.65rem',
                    borderRadius: '50px',
                    border: '1px solid rgba(16,185,129,0.3)',
                    background: 'rgba(16,185,129,0.1)',
                    color: '#10b981',
                    fontSize: '0.73rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.18s'
                  }}
                >
                  <Scale size={13} />
                  <span>Tare</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── SAFETY PROTOCOL VIOLATION ALERT MODAL ───────────────────────── */}
        {safetyAlert && (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 60,
            width: 'min(490px, 92vw)',
            backgroundColor: '#160a0a',
            border: '2px solid #ef4444',
            borderRadius: '14px',
            padding: '1.25rem',
            boxShadow: '0 0 50px rgba(239,68,68,0.5), 0 20px 50px rgba(0,0,0,0.85)',
            animation: 'bannerSlideDown 0.22s ease'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.75rem' }}>
              <div style={{
                width: '42px', height: '42px', borderRadius: '50%',
                backgroundColor: 'rgba(239,68,68,0.2)', border: '1px solid #ef4444',
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444',
                flexShrink: 0
              }}>
                <ShieldAlert size={26} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#fca5a5' }}>
                  {safetyAlert.title}
                </h3>
                <span style={{ fontSize: '0.66rem', color: '#f87171', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  OSHA / ACS LABORATORY PROTOCOL VIOLATION
                </span>
              </div>
            </div>

            <div style={{
              backgroundColor: 'rgba(239,68,68,0.12)',
              border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: '8px',
              padding: '0.75rem',
              marginBottom: '0.75rem',
              fontSize: '0.78rem',
              color: '#fecaca',
              lineHeight: 1.45
            }}>
              {safetyAlert.details}
            </div>

            <div style={{
              backgroundColor: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(234,179,8,0.25)',
              borderRadius: '8px',
              padding: '0.65rem 0.75rem',
              marginBottom: '1rem',
              fontSize: '0.74rem',
              color: '#fde047',
              lineHeight: 1.4
            }}>
              <strong>Remediation:</strong> {safetyAlert.remediation}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button
                onClick={() => setSafetyAlert(null)}
                style={{
                  padding: '0.45rem 1.1rem',
                  borderRadius: '8px',
                  border: '1px solid #ef4444',
                  backgroundColor: '#ef4444',
                  color: '#ffffff',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.15s'
                }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#dc2626'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = '#ef4444'}
              >
                Acknowledge Safety Rule
              </button>
            </div>
          </div>
        )}
      </main>

      {/* ── EQUIPMENT INSPECTOR MODAL ─────────────────────────────────────── */}
      <Modal isOpen={inspectorModalOpen} onClose={() => setInspectorModalOpen(false)} title="Equipment Inspector">
        {inspectedItem && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <span className="badge badge-blue" style={{ marginBottom: '0.4rem' }}>{inspectedItem.category}</span>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)' }}>{inspectedItem.name}</h3>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem', fontSize: '0.85rem' }}>
              <div style={{ padding: '0.65rem', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-md)' }}>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.72rem' }}>Capacity / Size</span>
                <span style={{ fontWeight: 700 }}>{inspectedItem.capacityOrSize || 'Standard'}</span>
              </div>
              <div style={{ padding: '0.65rem', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-md)' }}>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.72rem' }}>Material</span>
                <span style={{ fontWeight: 700 }}>{inspectedItem.material || 'Borosilicate Glass 3.3'}</span>
              </div>
            </div>
            <div>
              <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.3rem' }}>Purpose</h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>{inspectedItem.purpose}</p>
            </div>
            {inspectedItem.howUsed && (
              <div>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.3rem' }}>How to Use</h4>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>{inspectedItem.howUsed}</p>
              </div>
            )}
            <div style={{ padding: '0.8rem', backgroundColor: '#fffbeb', border: '1px solid #fde68a', borderRadius: 'var(--radius-md)', fontSize: '0.84rem', color: '#92400e' }}>
              <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.25rem' }}>
                <AlertTriangle size={15} /> Safety Precautions
              </div>
              {inspectedItem.precautions}
            </div>
          </div>
        )}
      </Modal>

      {/* ── PERIODIC TABLE MODAL ─────────────────────────────────────────────── */}
      <PeriodicTableModal isOpen={periodicTableOpen} onClose={() => setPeriodicTableOpen(false)} />

      {/* ── CHEMISTRY RULES & LAWS MODAL ─────────────────────────────────────── */}
      <Modal isOpen={rulesModalOpen} onClose={() => setRulesModalOpen(false)} title="⚖️ Fundamental Chemistry Laws & Quantitative Principles">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', maxHeight: '72vh', overflowY: 'auto', paddingRight: '0.25rem' }}>
          <div style={{
            padding: '0.65rem 0.85rem',
            backgroundColor: 'rgba(56,189,248,0.08)',
            border: '1px solid rgba(56,189,248,0.25)',
            borderRadius: '8px',
            fontSize: '0.78rem',
            color: '#cbd5e1',
            lineHeight: 1.45
          }}>
            Every chemical interaction on this 3D workbench is strictly evaluated according to the universal laws of chemistry, physical stoichiometry, net ionic equilibria, and American Chemical Society (ACS) lab safety regulations.
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {CHEMISTRY_RULES_GUIDE.map((law, idx) => (
              <div
                key={law.law}
                style={{
                  backgroundColor: 'rgba(255,255,255,0.035)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '10px',
                  padding: '0.85rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem', flexWrap: 'wrap', gap: '0.3rem' }}>
                  <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#38bdf8' }}>
                    {idx + 1}. {law.law}
                  </span>
                  <span style={{
                    fontSize: '0.65rem',
                    backgroundColor: 'rgba(56,189,248,0.15)',
                    color: '#38bdf8',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    fontFamily: 'monospace',
                    fontWeight: 700
                  }}>
                    {law.formula}
                  </span>
                </div>
                <div style={{ fontSize: '0.78rem', color: '#e2e8f0', lineHeight: 1.45, marginBottom: '0.45rem' }}>
                  {law.principle}
                </div>
                <div style={{
                  fontSize: '0.72rem',
                  color: '#94a3b8',
                  backgroundColor: 'rgba(0,0,0,0.3)',
                  padding: '0.4rem 0.6rem',
                  borderRadius: '6px',
                  borderLeft: '3px solid #38bdf8'
                }}>
                  <strong style={{ color: '#cbd5e1' }}>Lab Demonstration:</strong> {law.labExample}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Modal>

      {/* ── RESPONSIVE & ANIMATION STYLES ────────────────────────────────────── */}
      <style>{`
        @keyframes bannerSlideDown {
          from { opacity: 0; transform: translateX(-50%) translateY(-12px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
        @keyframes toastSlideDown {
          from { opacity: 0; transform: translateX(-50%) translateY(-10px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
        @keyframes sensorsFade {
          from { opacity: 0; transform: translateY(-6px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        @media (max-width: 640px) {
          .hidden-mobile {
            display: none !important;
          }
        }
        @media (max-width: 1024px) {
          .hidden-compact {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default VirtualLabPage;
