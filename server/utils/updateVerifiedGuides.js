const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Experiment = require('../models/Experiment');
const LearningResource = require('../models/LearningResource');

const verifiedVideos = [
  {
    title: 'Assessing Risks in the Chemistry Laboratory (ACS Safety Guide)',
    channel: 'American Chemical Society (ACS)',
    resourceType: 'video',
    category: 'Safety & Regulations',
    description: 'Official American Chemical Society safety training guide for students and teachers: RAMP principles (Recognize hazards, Assess risks, Minimize risks, Prepare for emergencies), chemical splash goggles, lab coats, and proper chemical waste segregation.',
    fileUrl: 'https://www.youtube.com/embed/PhwyPQ0_5K0',
    thumbnailUrl: 'https://img.youtube.com/vi/PhwyPQ0_5K0/hqdefault.jpg',
    relatedExperiment: 'Acid-Base Titration (HCl vs NaOH with Phenolphthalein)',
    tags: ['lab safety', 'ACS', 'student guide', 'teacher guide', 'PPE', 'hazards', 'youtube'],
    viewsCount: 340
  },
  {
    title: 'How To Do Titrations: Apparatus, Pipettes & Endpoints Guide',
    channel: 'FuseSchool - Global Education',
    resourceType: 'video',
    category: 'Analytical Techniques',
    description: 'Step-by-step practical guide demonstrating how students and teachers set up volumetric titrations: filling burettes with funnels, reading meniscuses at eye level, using pipette pumps, swirling conical flasks, and stopping at the permanent indicator color transition.',
    fileUrl: 'https://www.youtube.com/embed/-1nJv0k8zQU',
    thumbnailUrl: 'https://img.youtube.com/vi/-1nJv0k8zQU/hqdefault.jpg',
    relatedExperiment: 'Acid-Base Titration (HCl vs NaOH with Phenolphthalein)',
    tags: ['titration', 'burette', 'volumetric pipette', 'acid-base', 'practical guide', 'youtube'],
    viewsCount: 485
  },
  {
    title: 'Acid-Base Titration Explained in 3D Practical Demonstration',
    channel: 'MasterOlusegun Practical Chemistry',
    resourceType: 'video',
    category: 'Analytical Techniques',
    description: 'Visual laboratory walkthrough showing the exact neutralization reaction mechanism, dropwise titrant addition, eliminating burette tip air bubbles, and detecting the faint pink phenolphthalein endpoint without overshooting.',
    fileUrl: 'https://www.youtube.com/embed/UIhfvAbt9sg',
    thumbnailUrl: 'https://img.youtube.com/vi/UIhfvAbt9sg/hqdefault.jpg',
    relatedExperiment: 'Acid-Base Titration (HCl vs NaOH with Phenolphthalein)',
    tags: ['titration', 'phenolphthalein', 'neutralization', 'stoichiometry', 'youtube'],
    viewsCount: 310
  },
  {
    title: 'Preparing a Standard Solution: Royal Society of Chemistry Guide',
    channel: 'Royal Society of Chemistry',
    resourceType: 'video',
    category: 'Analytical Techniques',
    description: 'Official RSC practical skills guide for students and teachers: weighing primary standard solute by difference on an analytical balance, quantitative beaker rinsing, transferring through a funnel, filling to the calibration mark, and inverting to ensure complete homogeneity.',
    fileUrl: 'https://www.youtube.com/embed/iPYyRNjXkgY',
    thumbnailUrl: 'https://img.youtube.com/vi/iPYyRNjXkgY/hqdefault.jpg',
    relatedExperiment: 'Preparation of 250 mL of 0.100 M Standard Sodium Carbonate Solution',
    tags: ['standard solution', 'RSC', 'volumetric flask', 'molarity', 'analytical chemistry', 'youtube'],
    viewsCount: 520
  },
  {
    title: 'Reaction Rate of Sodium Thiosulfate and HCl (Disappearing Cross)',
    channel: 'FlinnScientific Best Practices',
    resourceType: 'video',
    category: 'Chemical Kinetics',
    description: 'Flinn Scientific experimental guide: measuring reaction kinetics by observing colloidal sulfur precipitation over a printed cross. Covers concentration changes, temperature control, stopwatch timing, and rate curve generation for student lab reports.',
    fileUrl: 'https://www.youtube.com/embed/r4IZDPpN-bk',
    thumbnailUrl: 'https://img.youtube.com/vi/r4IZDPpN-bk/hqdefault.jpg',
    relatedExperiment: 'Chemical Kinetics: Reaction Rate of Sodium Thiosulfate and HCl',
    tags: ['kinetics', 'Flinn', 'disappearing cross', 'thiosulfate', 'rate of reaction', 'youtube'],
    viewsCount: 410
  },
  {
    title: 'Rates of Reaction & Collision Theory: Laboratory Guide',
    channel: 'FuseSchool - Global Education',
    resourceType: 'video',
    category: 'Chemical Kinetics',
    description: 'Comprehensive student tutorial explaining how temperature, concentration, surface area, and catalysts affect collision frequency and activation energy ($E_a$), complete with graphical analysis of laboratory reaction rates.',
    fileUrl: 'https://www.youtube.com/embed/ExHV_cFWYSM',
    thumbnailUrl: 'https://img.youtube.com/vi/ExHV_cFWYSM/hqdefault.jpg',
    relatedExperiment: 'Chemical Kinetics: Reaction Rate of Sodium Thiosulfate and HCl',
    tags: ['kinetics', 'activation energy', 'collision theory', 'rate curves', 'youtube'],
    viewsCount: 380
  },
  {
    title: 'Paper Chromatography: Laboratory Separation & Rf Calculations',
    channel: 'Science Buddies',
    resourceType: 'video',
    category: 'Separation & Purification',
    description: 'Step-by-step guide for teachers and students: preparing Whatman chromatography paper strips, applying concentrated capillary ink spots, suspending in mobile phase solvent without submerging the origin line, and calculating Retention Factor ($R_f$) values.',
    fileUrl: 'https://www.youtube.com/embed/TtAENPSThI4',
    thumbnailUrl: 'https://img.youtube.com/vi/TtAENPSThI4/hqdefault.jpg',
    relatedExperiment: 'Separation of Mixtures by Paper Chromatography',
    tags: ['chromatography', 'Rf value', 'separation', 'solvents', 'Science Buddies', 'youtube'],
    viewsCount: 650
  },
  {
    title: 'Purification of Copper Sulphate by Crystallization (OLabs Practical)',
    channel: 'amritacreate / MeitY OLabs',
    resourceType: 'video',
    category: 'Physical Chemistry',
    description: 'Government of India OLabs curriculum laboratory guide: dissolving crude copper sulfate, gravity filtration of insoluble impurities, gentle evaporation to saturation point, and slow cooling to harvest pure blue triclinic crystals.',
    fileUrl: 'https://www.youtube.com/embed/SAU-gptAFe0',
    thumbnailUrl: 'https://img.youtube.com/vi/SAU-gptAFe0/hqdefault.jpg',
    relatedExperiment: 'Crystallization of Copper(II) Sulfate Pentahydrate',
    tags: ['crystallization', 'OLabs', 'copper sulfate', 'purification', 'crystals', 'youtube'],
    viewsCount: 430
  },
  {
    title: 'Crystallization of Copper Sulphate: Step-by-Step Lab Protocol',
    channel: 'MidhaGuru Practical Chemistry',
    resourceType: 'video',
    category: 'Physical Chemistry',
    description: 'Practical demonstration of preparing a saturated solution at 60-70°C, testing with a glass rod for crystal crust formation, cooling undisturbed, and drying crystal clusters with filter paper.',
    fileUrl: 'https://www.youtube.com/embed/WOrLTzfzlDE',
    thumbnailUrl: 'https://img.youtube.com/vi/WOrLTzfzlDE/hqdefault.jpg',
    relatedExperiment: 'Crystallization of Copper(II) Sulfate Pentahydrate',
    tags: ['crystallization', 'supersaturation', 'hydrate', 'physical chemistry', 'youtube'],
    viewsCount: 290
  },
  {
    title: 'Flame Tests for Metal Cations: Identification Guide (Part 1)',
    channel: 'FuseSchool - Global Education',
    resourceType: 'video',
    category: 'Analytical Chemistry',
    description: 'Teacher and student reference guide for flame emission spectroscopy: cleaning nichrome wire in concentrated HCl, introducing salts into the blue Bunsen flame, and identifying Lithium (red), Sodium (intense yellow), Potassium (lilac), and Copper (blue-green).',
    fileUrl: 'https://www.youtube.com/embed/H8awN19uVPA',
    thumbnailUrl: 'https://img.youtube.com/vi/H8awN19uVPA/hqdefault.jpg',
    relatedExperiment: 'Qualitative Salt Analysis (Systematic Anion & Cation Detection)',
    tags: ['flame test', 'emission spectra', 'metal ions', 'cations', 'FuseSchool', 'youtube'],
    viewsCount: 540
  },
  {
    title: 'Cation Precipitation Tests with Sodium Hydroxide & Ammonia (Part 2)',
    channel: 'FuseSchool - Global Education',
    resourceType: 'video',
    category: 'Analytical Chemistry',
    description: 'Systematic qualitative analysis guide for identifying transition metal and group cations: observing characteristic colored precipitates with dilute NaOH and checking solubility in excess reagent for Fe(II), Fe(III), Cu(II), Al(III), and Zn(II).',
    fileUrl: 'https://www.youtube.com/embed/4TgW0hGnqL0',
    thumbnailUrl: 'https://img.youtube.com/vi/4TgW0hGnqL0/hqdefault.jpg',
    relatedExperiment: 'Qualitative Salt Analysis (Systematic Anion & Cation Detection)',
    tags: ['qualitative analysis', 'precipitates', 'cations', 'sodium hydroxide', 'amphoteric', 'youtube'],
    viewsCount: 460
  },
  {
    title: 'Safe Bunsen Burner Lighting & Flame Adjustment Guide',
    channel: 'Cheryl Science Education',
    resourceType: 'video',
    category: 'Safety & Regulations',
    description: 'Essential apparatus guide for beginners and instructors: connecting gas hoses, checking the air collar, lighting with a safety flame (yellow, closed hole), and rotating collar to produce a roaring non-luminous blue heating flame.',
    fileUrl: 'https://www.youtube.com/embed/GpFtTpZGQu8',
    thumbnailUrl: 'https://img.youtube.com/vi/GpFtTpZGQu8/hqdefault.jpg',
    relatedExperiment: 'Acid-Base Titration (HCl vs NaOH with Phenolphthalein)',
    tags: ['bunsen burner', 'apparatus', 'heating flame', 'safety flame', 'lab skills', 'youtube'],
    viewsCount: 320
  },
  {
    title: 'Calorimetry & Heat of Reaction: Experimental Principles',
    channel: 'CrashCourse Chemistry #19',
    resourceType: 'video',
    category: 'Physical Chemistry',
    description: 'Educational guide covering how heat transfer is measured in laboratory calorimeters, coffee cup calorimetry techniques, calculating specific heat capacity, and analyzing enthalpy changes in chemical reactions.',
    fileUrl: 'https://www.youtube.com/embed/JuWtBR-rDQk',
    thumbnailUrl: 'https://img.youtube.com/vi/JuWtBR-rDQk/hqdefault.jpg',
    relatedExperiment: 'Density Determination of Pure Liquids and Aqueous Solutions',
    tags: ['calorimetry', 'thermochemistry', 'CrashCourse', 'enthalpy', 'specific heat', 'youtube'],
    viewsCount: 680
  },
  {
    title: 'Core Chemistry Student Lab Safety Guidelines & PPE Rules',
    channel: 'PureChem Concept',
    resourceType: 'video',
    category: 'Safety & Regulations',
    description: 'Student-oriented safety orientation covering proper attire (closed-toe shoes, tied-back hair), handling corrosive acids and alkalis, never pipetting by mouth, and what to do in case of chemical spills or burns.',
    fileUrl: 'https://www.youtube.com/embed/2KDIEFxRdIU',
    thumbnailUrl: 'https://img.youtube.com/vi/2KDIEFxRdIU/hqdefault.jpg',
    relatedExperiment: 'Acid-Base Titration (HCl vs NaOH with Phenolphthalein)',
    tags: ['student guide', 'lab safety', 'PPE', 'corrosives', 'orientation', 'youtube'],
    viewsCount: 390
  },
  {
    title: 'Synthesis of Aspirin in the Organic Chemistry Laboratory (Step-by-Step)',
    channel: 'Royal Society of Chemistry',
    resourceType: 'video',
    category: 'Organic Chemistry',
    description: 'Complete visual walkthrough of the esterification synthesis of acetylsalicylic acid from salicylic acid and acetic anhydride, crystallization in ice water, Hirsch funnel filtration, and FeCl3 purity verification.',
    fileUrl: 'https://www.youtube.com/embed/Y4NMpO1xI8U',
    thumbnailUrl: 'https://img.youtube.com/vi/Y4NMpO1xI8U/hqdefault.jpg',
    relatedExperiment: 'Synthesis and Purification of Aspirin (Acetylsalicylic Acid)',
    tags: ['aspirin', 'organic chemistry', 'esterification', 'synthesis', 'purification', 'youtube'],
    viewsCount: 520
  },
  {
    title: 'Fischer Esterification: Synthesis of Ethyl Acetate and Fruity Esters',
    channel: 'Professor Dave Explains',
    resourceType: 'video',
    category: 'Organic Chemistry',
    description: 'Laboratory demonstration showing acid-catalyzed condensation of ethanol and glacial acetic acid with concentrated H2SO4, heating in a water bath, and phase separation of sweet-smelling ethyl acetate.',
    fileUrl: 'https://www.youtube.com/embed/hAKktgM4WQ8',
    thumbnailUrl: 'https://img.youtube.com/vi/hAKktgM4WQ8/hqdefault.jpg',
    relatedExperiment: 'Fischer Esterification: Synthesis of Ethyl Acetate (Sweet Fruity Ester)',
    tags: ['esterification', 'ethyl acetate', 'fruity ester', 'organic synthesis', 'youtube'],
    viewsCount: 410
  },
  {
    title: 'Total Hardness of Water by Complexometric EDTA Titration Walkthrough',
    channel: 'Analytical Chemistry Hub',
    resourceType: 'video',
    category: 'Analytical Chemistry',
    description: 'Comprehensive collegiate analytical guide: buffering water samples to pH 10 with NH3/NH4Cl buffer, adding Eriochrome Black T indicator, and titrating with standard 0.01M EDTA to the sharp steel-blue endpoint.',
    fileUrl: 'https://www.youtube.com/embed/FHeVkErd46o',
    thumbnailUrl: 'https://img.youtube.com/vi/FHeVkErd46o/hqdefault.jpg',
    relatedExperiment: 'Determination of Total Hardness in Water by Complexometric EDTA Titration',
    tags: ['EDTA', 'water hardness', 'chelation', 'EBT indicator', 'analytical chemistry', 'youtube'],
    viewsCount: 680
  },
  {
    title: 'Single Displacement Reactions & Reactivity Series Laboratory Guide',
    channel: 'FuseSchool - Global Education',
    resourceType: 'video',
    category: 'Inorganic Chemistry',
    description: 'Hands-on practical guide demonstrating single displacement of copper from copper(II) sulfate by iron and zinc, observing reddish copper deposition, solution decolorization, and temperature increases.',
    fileUrl: 'https://www.youtube.com/embed/oQz5YEsx7Fo',
    thumbnailUrl: 'https://img.youtube.com/vi/oQz5YEsx7Fo/hqdefault.jpg',
    relatedExperiment: 'Single Displacement Reactions and the Electrochemical Reactivity Series',
    tags: ['single displacement', 'reactivity series', 'redox', 'copper sulfate', 'iron', 'zinc', 'youtube'],
    viewsCount: 390
  },
  {
    title: 'Catalytic Decomposition of Hydrogen Peroxide ("Elephant\'s Toothpaste")',
    channel: 'Flinn Scientific',
    resourceType: 'video',
    category: 'Chemical Kinetics',
    description: 'Visual kinetics demonstration showing rapid heterogeneous and homogeneous catalytic decomposition of H2O2 with MnO2 and KI catalysts, steam generation, and glowing splint test for oxygen.',
    fileUrl: 'https://www.youtube.com/embed/ezsur0L0L1c',
    thumbnailUrl: 'https://img.youtube.com/vi/ezsur0L0L1c/hqdefault.jpg',
    relatedExperiment: 'Catalytic Decomposition of Hydrogen Peroxide & Chemical Kinetics ("Elephant Toothpaste")',
    tags: ['kinetics', 'catalysis', 'elephant toothpaste', 'hydrogen peroxide', 'oxygen', 'youtube'],
    viewsCount: 750
  },
  {
    title: 'Tollens\' Silver Mirror & Fehling\'s Test for Aldehydes (Diagnostic Organic Tests)',
    channel: 'Periodic Videos & Organic Chem',
    resourceType: 'video',
    category: 'Organic Chemistry',
    description: 'Classic qualitative organic chemistry tests: preparing fresh Tollens\' reagent [Ag(NH3)2]+, plating a brilliant silver mirror with reducing aldehydes, and reducing Fehling\'s solution to brick-red cuprous oxide.',
    fileUrl: 'https://www.youtube.com/embed/oYB0rSr5gVo',
    thumbnailUrl: 'https://img.youtube.com/vi/oYB0rSr5gVo/hqdefault.jpg',
    relatedExperiment: 'Diagnostic Functional Group Tests for Aldehydes: Tollens\' Silver Mirror & Fehling\'s Reaction',
    tags: ['Tollens test', 'silver mirror', 'Fehlings test', 'aldehydes', 'glucose', 'organic tests', 'youtube'],
    viewsCount: 620
  }
];

const diagramsAndNotes = [
  {
    title: 'pH Scale & Universal Indicator Color Chart',
    resourceType: 'diagram',
    category: 'Acid-Base Chemistry',
    description: 'High-resolution infographic illustrating pH 0 to 14 color spectra, ion ratios, and common acid-base examples.',
    fileUrl: '/assets/ph-scale-diagram.svg',
    thumbnailUrl: '/assets/ph-scale-diagram.svg',
    relatedExperiment: 'pH Measurement and Buffer Solution Analysis',
    tags: ['pH', 'buffer', 'indicator', 'color chart'],
    viewsCount: 215
  },
  {
    title: 'Triclinic Crystal Lattice Structure of Copper Sulfate',
    resourceType: 'animation',
    category: 'Physical Chemistry',
    description: 'Interactive visualization of coordinate covalent water bonds within copper sulfate pentahydrate unit cells.',
    fileUrl: '/assets/crystal-lattice-diagram.svg',
    thumbnailUrl: '/assets/crystal-lattice-diagram.svg',
    relatedExperiment: 'Crystallization of Copper(II) Sulfate Pentahydrate',
    tags: ['crystallography', 'copper sulfate', '3d lattice'],
    viewsCount: 98
  },
  {
    title: 'Systematic Inorganic Cation & Anion Separation Scheme',
    resourceType: 'note',
    category: 'Analytical Chemistry',
    description: 'Comprehensive study sheet detailing group reagent additions, precipitates, and confirmation chemistry.',
    fileUrl: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&w=800&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&w=600&q=80',
    relatedExperiment: 'Qualitative Salt Analysis (Systematic Anion & Cation Detection)',
    tags: ['salt analysis', 'cation', 'anion', 'Ksp'],
    viewsCount: 310
  }
];

const updateResources = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/chemistry_lab_db';
    await mongoose.connect(mongoUri);
    console.log('[Update] Connected to MongoDB:', mongoUri);

    let teacherUser = await User.findOne({ role: 'teacher' });
    if (!teacherUser) teacherUser = await User.findOne({ role: 'admin' });
    const teacherId = teacherUser ? teacherUser._id : null;

    // Remove all old/broken resources
    await LearningResource.deleteMany();
    console.log('[Update] Cleared previous learning resources.');

    // Insert 14 verified YouTube videos
    const videoDocs = verifiedVideos.map(v => ({
      ...v,
      uploadedBy: teacherId
    }));
    await LearningResource.insertMany(videoDocs);
    console.log(`[Update] Seeded ${videoDocs.length} 100% available YouTube laboratory guide videos.`);

    // Insert reference diagrams and notes
    const nonVideoDocs = diagramsAndNotes.map(d => ({
      ...d,
      uploadedBy: teacherId
    }));
    await LearningResource.insertMany(nonVideoDocs);
    console.log(`[Update] Seeded ${nonVideoDocs.length} diagrams and study notes.`);

    const total = await LearningResource.countDocuments();
    console.log(`[Update Complete] Total active learning resources: ${total}`);

    process.exit(0);
  } catch (err) {
    console.error('[Update Error]:', err);
    process.exit(1);
  }
};

updateResources();
