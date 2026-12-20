const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

if (!process.env.VERCEL) {
  dotenv.config({ path: path.join(__dirname, '..', '.env') });
}

const User = require('../models/User');
const Experiment = require('../models/Experiment');
const Chemical = require('../models/Chemical');
const Equipment = require('../models/Equipment');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const PracticalReport = require('../models/PracticalReport');
const ClassroomSession = require('../models/ClassroomSession');
const LearningResource = require('../models/LearningResource');
const AuditLog = require('../models/AuditLog');

const seedDatabase = async ({ reset = true } = {}) => {
  try {
    if (mongoose.connection.readyState === 0) {
      const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/chemistry_lab_db';
      await mongoose.connect(mongoUri);
      console.log('[Seed] Connected to database:', mongoUri);
    }

    if (reset) {
      // Clear existing data
      await User.deleteMany();
      await Experiment.deleteMany();
      await Chemical.deleteMany();
      await Equipment.deleteMany();
      await Quiz.deleteMany();
      await QuizAttempt.deleteMany();
      await PracticalReport.deleteMany();
      await ClassroomSession.deleteMany();
      await LearningResource.deleteMany();
      await AuditLog.deleteMany();
      console.log('[Seed] Cleared existing records.');
    }

    // 1. Create Default Users (Student, Teacher, Admin)
    const adminUser = await User.create({
      name: 'Dr. Sarah Mitchell (Admin)',
      email: 'admin@chemlab.edu',
      password: 'Admin@123',
      role: 'admin',
      department: 'Department of Chemistry & Lab Administration',
      bio: 'Head Laboratory Coordinator overseeing digital curriculum and chemical safety.'
    });

    const teacherUser = await User.create({
      name: 'Prof. Alan Vance',
      email: 'teacher@chemlab.edu',
      password: 'Teacher@123',
      role: 'teacher',
      department: 'Physical & Analytical Chemistry',
      teacherId: 'TCH-8821',
      bio: 'Senior Lecturer specializing in titrimetric analysis and molecular kinetics.'
    });

    const studentUser = await User.create({
      name: 'Alex Rivera',
      email: 'student@chemlab.edu',
      password: 'Student@123',
      role: 'student',
      department: 'Bachelor of Science (Chemistry Major)',
      rollNo: 'CHM-2024-042',
      bio: 'Undergraduate student enthusiastic about synthesis and virtual simulations.'
    });

    // Also seed @chem.edu aliases for maximum convenience
    const [, , studentAlias] = await User.create([
      {
        name: 'Dr. Sarah Mitchell (Admin)',
        email: 'admin@chem.edu',
        password: 'Admin@123',
        role: 'admin',
        department: 'Department of Chemistry & Lab Administration',
        bio: 'Head Laboratory Coordinator overseeing digital curriculum and chemical safety.'
      },
      {
        name: 'Prof. Alan Vance',
        email: 'teacher@chem.edu',
        password: 'Teacher@123',
        role: 'teacher',
        department: 'Physical & Analytical Chemistry',
        teacherId: 'TCH-8821',
        bio: 'Senior Lecturer specializing in titrimetric analysis and molecular kinetics.'
      },
      {
        name: 'Alex Rivera',
        email: 'student@chem.edu',
        password: 'Student@123',
        role: 'student',
        department: 'Bachelor of Science (Chemistry Major)',
        rollNo: 'CHM-2024-042',
        bio: 'Undergraduate student enthusiastic about synthesis and virtual simulations.'
      }
    ]);

    console.log('[Seed] Created default user accounts.');

    // 2. Seed Chemical Inventory (60+ chemicals)
    const chemicalsData = require('./chemicalsSeedData');
    await Chemical.insertMany(chemicalsData);
    console.log('[Seed] Seeded ' + chemicalsData.length + ' chemicals.');

    // 3. Seed Laboratory Equipment (60+ items)
    const equipmentData = require('./equipmentSeedData');
    await Equipment.insertMany(equipmentData);
    console.log('[Seed] Seeded ' + equipmentData.length + ' laboratory equipment items.');

    // 4. Seed Practical Experiments (14 complete experiments matching prompt requirements)
    const experimentsData = [
      {
        title: 'Acid-Base Titration (HCl vs NaOH with Phenolphthalein)',
        category: 'Acid-Base Chemistry',
        objective: 'Determine the unknown concentration of a hydrochloric acid (HCl) solution by volumetric titration with standardized 0.1M sodium hydroxide (NaOH) using phenolphthalein indicator.',
        theory: 'Titration is a fundamental analytical technique based on neutralization stoichiometry: HCl(aq) + NaOH(aq) → NaCl(aq) + H2O(l). At the equivalence point, moles of hydronium ions (H+) equal moles of hydroxide ions (OH-). Phenolphthalein transitions from colorless in acidic solution to a permanent faint pink at pH 8.2–8.4, signaling the stoichiometric end-point.',
        requiredApparatus: [
          '50 mL Burette with PTFE stopcock',
          'Retort stand & clamp',
          '250 mL Conical flask',
          '25 mL Volumetric pipette',
          'Pipette filler bulb',
          'White ceramic tile',
          'Wash bottle'
        ],
        requiredChemicals: [
          { name: 'Sodium Hydroxide (Standardized)', amount: '100 mL', formula: '0.10 M NaOH' },
          { name: 'Hydrochloric Acid (Sample)', amount: '75 mL', formula: 'HCl (Unknown Conc.)' },
          { name: 'Phenolphthalein Indicator Solution', amount: '2-3 drops', formula: 'C20H14O4 in Ethanol' },
          { name: 'Deionized Water', amount: '200 mL', formula: 'H2O' }
        ],
        safetyPrecautions: [
          'Wear standard laboratory splash goggles, chemical-resistant nitrile gloves, and a fastened lab coat.',
          'NaOH is caustic and causes severe ocular damage; flush immediately if contact occurs.',
          'Use a pipette pump; never use mouth suction to draw acid or alkali.',
          'Inspect the burette for chips or cracks before filling with alkaline solution.'
        ],
        steps: [
          {
            stepNumber: 1,
            title: 'Burette Preparation',
            instruction: 'Rinse the 50 mL burette with distilled water, then with 5 mL of 0.1M NaOH. Fill with NaOH past the 0.00 mL mark and drain to eliminate tip air bubbles.',
            actionType: 'add_chemical',
            hint: 'Tap the tip lightly to dislodge any persistent air bubbles under the stopcock.'
          },
          {
            stepNumber: 2,
            title: 'Pipetting Acid Sample',
            instruction: 'Pipette exactly 25.00 mL of the unknown HCl solution into a clean 250 mL conical flask.',
            actionType: 'pour',
            hint: 'Ensure the bottom of the acid meniscus touches the 25 mL calibration ring.'
          },
          {
            stepNumber: 3,
            title: 'Adding Indicator',
            instruction: 'Add 2 drops of phenolphthalein indicator to the conical flask. Note that the solution remains completely clear and colorless.',
            actionType: 'add_chemical',
            hint: 'Adding too much indicator shifts the required titration volume slightly.'
          },
          {
            stepNumber: 4,
            title: 'Titration Execution',
            instruction: 'Place flask on white tile beneath burette. Open stopcock while constantly swirling flask until a faint pink blush persists for 30 seconds.',
            actionType: 'titrate',
            hint: 'Add drop-by-drop as you approach the pink flash point.'
          },
          {
            stepNumber: 5,
            title: 'Observation and Recording',
            instruction: 'Record final burette reading at lower meniscus to the nearest 0.05 mL. Calculate concordant titres.',
            actionType: 'observe',
            hint: 'Concordant titres should agree within ±0.10 mL.'
          }
        ],
        expectedObservations: 'The initial HCl solution remains crystal clear upon adding phenolphthalein. Upon titrating with NaOH, transient pink swirls appear and vanish with swirling. At the equivalence end point, one single half-drop imparts a persistent pale blush pink color throughout the solution.',
        resultAndConclusion: 'The concentration of the sample hydrochloric acid is determined using M1V1 = M2V2. For a typical student run with 25.0 mL HCl and 24.60 mL of 0.100 M NaOH, M_HCl = (0.100 * 24.60) / 25.00 = 0.0984 M.',
        difficulty: 'Beginner',
        durationMinutes: 35,
        labSimulationType: 'titration',
        initialLiquidColor: '#e0f2fe',
        reactionLiquidColor: '#f43f5e',
        isPublished: true,
        createdBy: teacherUser._id
      },
      {
        title: 'pH Measurement and Buffer Solution Analysis',
        category: 'Acid-Base Chemistry',
        objective: 'Measure and compare the pH of strong acids, weak acids, household solutions, and evaluate the buffering capacity of acetate buffer upon addition of strong acid and base.',
        theory: 'pH is defined as -log10[H3O+]. Strong acids dissociate completely in aqueous solution, yielding high [H3O+] and pH 1-2. Buffer solutions contain comparable concentrations of a weak conjugate acid-base pair (e.g. CH3COOH and CH3COONa) which resist changes in pH via Le Chatelier shifting: adding H+ reacts with CH3COO-, while adding OH- reacts with CH3COOH.',
        requiredApparatus: [
          'Digital pH Meter with calibrated glass electrode',
          'Standard buffer calibration sachets (pH 4.01, 7.00, 10.01)',
          '100 mL Beakers (6 pcs)',
          'Wash bottle with distilled water',
          'Magnetic stirrer and PTFE stir bar'
        ],
        requiredChemicals: [
          { name: '0.1 M Hydrochloric Acid', amount: '50 mL', formula: 'HCl' },
          { name: '0.1 M Acetic Acid', amount: '50 mL', formula: 'CH3COOH' },
          { name: '0.1 M Sodium Acetate Buffer', amount: '100 mL', formula: 'CH3COOH / CH3COONa' },
          { name: '0.1 M Sodium Hydroxide', amount: '50 mL', formula: 'NaOH' },
          { name: 'Universal Indicator Solution', amount: '10 mL', formula: 'Mixed pH range 1-14' }
        ],
        safetyPrecautions: [
          'Handle acidic and basic solutions with protective safety eyewear.',
          'Rinse the fragile glass pH bulb carefully with wash bottle; never rub dry with abrasive paper.'
        ],
        steps: [
          {
            stepNumber: 1,
            title: 'pH Meter Calibration',
            instruction: 'Immerse electrode into standard buffer 7.00, press calibrate, rinse with deionized water, and repeat with buffer 4.01.',
            actionType: 'measure_ph',
            hint: 'Ensure temperature compensation is set to current lab temperature (25°C).'
          },
          {
            stepNumber: 2,
            title: 'Measuring Strong and Weak Acids',
            instruction: 'Record stable digital pH readings for 0.1 M HCl (expected pH ~1.0) and 0.1 M Acetic Acid (expected pH ~2.9).',
            actionType: 'observe',
            hint: 'Allow 15 seconds for reading to stabilize.'
          },
          {
            stepNumber: 3,
            title: 'Testing Buffer Action',
            instruction: 'Add 1.0 mL of 0.1 M HCl to 25 mL of unbuffered water vs 25 mL of acetate buffer; compare pH shift.',
            actionType: 'add_chemical',
            hint: 'Unbuffered water pH drops drastically; buffer pH changes by less than 0.1 units.'
          }
        ],
        expectedObservations: 'Water pH drops dramatically from ~6.8 to ~2.2 upon adding 1 mL HCl. In contrast, the acetate buffer solution holds its pH around 4.74 with minimal fluctuation due to conjugate neutralization.',
        resultAndConclusion: 'Demonstrated the quantitative pH scale and verified the Henderson-Hasselbalch equation for buffer action.',
        difficulty: 'Beginner',
        durationMinutes: 25,
        labSimulationType: 'ph_measurement',
        initialLiquidColor: '#38bdf8',
        reactionLiquidColor: '#10b981',
        isPublished: true,
        createdBy: teacherUser._id
      },
      {
        title: 'Crystallization of Copper(II) Sulfate Pentahydrate',
        category: 'Physical Chemistry',
        objective: 'Prepare a pure crystalline sample of copper(II) sulfate pentahydrate from an impure sample by supersaturation and slow cooling.',
        theory: 'Solubility of most ionic solids increases significantly with temperature. By preparing a saturated solution of CuSO4 at boiling temperature (~90°C) and allowing it to cool slowly undisturbed, copper sulfate crystallizes out in characteristic triclinic blue prisms while soluble impurities remain in mother liquor.',
        requiredApparatus: [
          '250 mL Glass Beaker',
          'Bunsen Burner, Tripod & Wire Gauze',
          'Glass Stirring Rod',
          'Funnel and Filter Paper',
          'Evaporating Dish & Watch Glass'
        ],
        requiredChemicals: [
          { name: 'Crude Copper Sulfate Powder', amount: '25 g', formula: 'CuSO4·5H2O' },
          { name: 'Dilute Sulfuric Acid', amount: '2 mL', formula: '1 M H2SO4 (prevents hydrolysis)' },
          { name: 'Distilled Water', amount: '50 mL', formula: 'H2O' }
        ],
        safetyPrecautions: [
          'Wear safety goggles when heating solutions near boiling point.',
          'Copper sulfate is toxic to aquatic life; dispose in designated heavy metal waste container.'
        ],
        steps: [
          {
            stepNumber: 1,
            title: 'Dissolution at Elevated Temperature',
            instruction: 'Dissolve 20g crude copper sulfate in 40 mL hot distilled water with 2 mL dilute H2SO4 on the burner tripod.',
            actionType: 'heat',
            hint: 'Add solid in small portions while stirring with glass rod.'
          },
          {
            stepNumber: 2,
            title: 'Hot Gravity Filtration',
            instruction: 'Filter the near-boiling blue solution through fluted filter paper into an evaporating dish to remove insoluble debris.',
            actionType: 'pour',
            hint: 'Pre-warm the glass funnel with hot water to avoid premature crystallization in stem.'
          },
          {
            stepNumber: 3,
            title: 'Slow Cooling & Crystal Growth',
            instruction: 'Cover evaporating basin with a watch glass and leave undisturbed in a cool locker for 24-48 hours.',
            actionType: 'observe',
            hint: 'Do not disturb the dish during crystal formation for large, well-defined monoclinic prisms.'
          }
        ],
        expectedObservations: 'Deep blue solution yields beautiful translucent, diamond-like deep blue triclinic crystal prisms adhering to the basin bottom.',
        resultAndConclusion: 'Successfully isolated high-purity crystalline copper sulfate. Measured yield and percentage recovery calculated.',
        difficulty: 'Intermediate',
        durationMinutes: 45,
        labSimulationType: 'crystallization',
        initialLiquidColor: '#0284c7',
        reactionLiquidColor: '#2563eb',
        isPublished: true,
        createdBy: teacherUser._id
      },
      {
        title: 'Qualitative Salt Analysis (Systematic Anion & Cation Detection)',
        category: 'Analytical Chemistry',
        objective: 'Systematically identify the acid radical (anion) and basic radical (cation) in an unknown inorganic salt sample through preliminary and confirmatory tests.',
        theory: 'Qualitative inorganic analysis employs selective precipitation, complexation, and gas evolution reactions. Anions (Cl-, SO4(2-), CO3(2-)) are identified by reactions with dilute H2SO4, AgNO3, and BaCl2. Cations (Cu2+, Fe3+, NH4+, Ba2+) are grouped based on solubility product (Ksp) constants.',
        requiredApparatus: [
          'Test tube rack with 10 borosilicate tubes',
          'Wooden test tube clamp',
          'Bunsen Burner',
          'Platinum wire for flame test',
          'Droppers and reagent bottles'
        ],
        requiredChemicals: [
          { name: 'Unknown Salt Sample', amount: '5 g', formula: 'Unknown' },
          { name: 'Dilute & Conc. Hydrochloric Acid', amount: '20 mL', formula: 'HCl' },
          { name: 'Barium Chloride Reagent', amount: '10 mL', formula: 'BaCl2 0.1 M' },
          { name: 'Silver Nitrate Reagent', amount: '10 mL', formula: 'AgNO3 0.1 M' },
          { name: 'Ammonium Hydroxide', amount: '15 mL', formula: 'NH4OH' }
        ],
        safetyPrecautions: [
          'Conduct reactions involving concentrated acids under the fume hood.',
          'Never inhale evolved gases directly; waft vapor gently toward nose.'
        ],
        steps: [
          {
            stepNumber: 1,
            title: 'Preliminary Physical Examination',
            instruction: 'Note color, crystalline state, and odor of the unknown salt.',
            actionType: 'observe',
            hint: 'Blue hints Cu2+; light green hints Fe2+; white indicates absence of transition metal d-d ions.'
          },
          {
            stepNumber: 2,
            title: 'Action of Dilute & Conc. Acids',
            instruction: 'Treat a pinch of salt with dilute HCl in a test tube. Check for effervescence of CO2 or pungent choking fumes.',
            actionType: 'add_chemical',
            hint: 'Vigorous effervescence turning lime water milky confirms Carbonate (CO3 2-).'
          },
          {
            stepNumber: 3,
            title: 'Confirmatory Barium Chloride Test',
            instruction: 'To aqueous salt solution, add 1 mL of BaCl2. A heavy white precipitate insoluble in dilute HCl confirms Sulfate (SO4 2-).',
            actionType: 'add_chemical',
            hint: 'BaSO4 has an extremely low Ksp = 1.1 x 10^-10.'
          }
        ],
        expectedObservations: 'A white precipitate forms immediately upon adding BaCl2, persisting after adding dilute HCl, confirming sulfate.',
        resultAndConclusion: 'The unknown inorganic salt sample was definitively identified as Barium Sulfate / Sodium Sulfate.',
        difficulty: 'Advanced',
        durationMinutes: 40,
        labSimulationType: 'precipitation',
        initialLiquidColor: '#f1f5f9',
        reactionLiquidColor: '#ffffff',
        isPublished: true,
        createdBy: teacherUser._id
      },
      {
        title: 'Chemical Kinetics: Reaction Rate of Sodium Thiosulfate and HCl',
        category: 'Chemical Kinetics',
        objective: 'Investigate the effect of concentration and temperature on the rate of reaction between sodium thiosulfate and hydrochloric acid.',
        theory: 'Na2S2O3(aq) + 2HCl(aq) → 2NaCl(aq) + SO2(g) + S(s) + H2O(l). The reaction produces colloidal elemental sulfur which gradually turns the solution opaque. By timing how long it takes for a black cross marked on paper beneath the flask to become invisible, the relative rate (1/t) can be calculated and plotted.',
        requiredApparatus: [
          '100 mL Conical flasks (5 pcs)',
          '50 mL Measuring cylinders',
          'Digital Stopwatch',
          'White paper with black marker cross',
          'Thermometer'
        ],
        requiredChemicals: [
          { name: 'Sodium Thiosulfate Solution', amount: '150 mL', formula: '0.1 M Na2S2O3' },
          { name: 'Hydrochloric Acid', amount: '50 mL', formula: '2.0 M HCl' },
          { name: 'Distilled Water', amount: '200 mL', formula: 'H2O' }
        ],
        safetyPrecautions: [
          'Perform in a well-ventilated space as sulfur dioxide (SO2) gas is released.',
          'Asthmatics must take caution not to inhale vapors.'
        ],
        steps: [
          {
            stepNumber: 1,
            title: 'Reagent Preparation',
            instruction: 'Measure 50 mL of 0.1 M Na2S2O3 into a conical flask and place it over the black cross on paper.',
            actionType: 'pour',
            hint: 'Ensure view is directly down from the flask mouth.'
          },
          {
            stepNumber: 2,
            title: 'Reaction Start & Timing',
            instruction: 'Rapidly add 5 mL of 2 M HCl, start stopwatch simultaneously, swirl once, and watch cross.',
            actionType: 'add_chemical',
            hint: 'Keep eye position constant directly above flask.'
          },
          {
            stepNumber: 3,
            title: 'Cross Invisibility Mark',
            instruction: 'Stop the timer the exact instant the black cross disappears under milky colloidal sulfur.',
            actionType: 'observe',
            hint: 'Repeat with diluted concentrations: 40mL thiosulfate + 10mL water, 30mL + 20mL, etc.'
          }
        ],
        expectedObservations: 'The clear colorless solution turns cloudy yellow-white as microscopic sulfur particles scatter light. Rate increases proportionally with thiosulfate concentration.',
        resultAndConclusion: 'Rate is directly proportional to concentration, confirming first-order kinetics with respect to thiosulfate.',
        difficulty: 'Intermediate',
        durationMinutes: 30,
        labSimulationType: 'precipitation',
        initialLiquidColor: '#e2e8f0',
        reactionLiquidColor: '#fef08a',
        isPublished: true,
        createdBy: teacherUser._id
      },
      {
        title: 'Preparation of 250 mL of 0.100 M Standard Sodium Carbonate Solution',
        category: 'Analytical Chemistry',
        objective: 'Accurately prepare a primary standard solution of 0.100 M sodium carbonate (Na2CO3) in a 250 mL volumetric flask for volumetric calibrations.',
        theory: 'A primary standard must be obtained in high purity (>99.9%), stable in air, and have high molar mass. Anhydrous Na2CO3 meets these criteria. Molar mass = 105.99 g/mol. Mass required for 250 mL of 0.1 M = (0.100 mol/L) * (0.250 L) * (105.99 g/mol) = 2.650 g.',
        requiredApparatus: [
          'Analytical balance (0.001 g)',
          'Weighing bottle / glass boat',
          '250 mL Volumetric flask with glass stopper',
          'Glass funnel',
          'Wash bottle with deionized water',
          '100 mL Beaker'
        ],
        requiredChemicals: [
          { name: 'Anhydrous Sodium Carbonate (AR Grade)', amount: '3.0 g', formula: 'Na2CO3' },
          { name: 'Deionized Water', amount: '300 mL', formula: 'H2O' }
        ],
        safetyPrecautions: [
          'Wear protective gloves and goggles.',
          'Dry sodium carbonate in an oven at 120°C for 1 hour to expel moisture prior to weighing.'
        ],
        steps: [
          {
            stepNumber: 1,
            title: 'Precision Weighing',
            instruction: 'Weigh accurately 2.650 g of oven-dried anhydrous Na2CO3 on the analytical balance.',
            actionType: 'observe',
            hint: 'Use the tare button and transfer with a clean spatula.'
          },
          {
            stepNumber: 2,
            title: 'Quantitative Transfer',
            instruction: 'Dissolve in 50 mL distilled water in beaker and transfer through funnel into volumetric flask with three rinses.',
            actionType: 'pour',
            hint: 'Rinse beaker and funnel thoroughly into flask to ensure 100% transfer.'
          },
          {
            stepNumber: 3,
            title: 'Dilution to Meniscus Mark',
            instruction: 'Add water to within 1 cm of calibration ring. Use dropper to bring bottom of meniscus precisely to ring. Invert 10 times.',
            actionType: 'stir',
            hint: 'Inverting thoroughly ensures homogeneous solution density.'
          }
        ],
        expectedObservations: 'Clear colorless homogeneous solution with exactly 0.1000 M concentration.',
        resultAndConclusion: 'Successfully prepared 250 mL of primary standard solution ready for calibrating secondary acids.',
        difficulty: 'Beginner',
        durationMinutes: 20,
        labSimulationType: 'solubility',
        initialLiquidColor: '#f8fafc',
        reactionLiquidColor: '#f0fdf4',
        isPublished: true,
        createdBy: teacherUser._id
      },
      {
        title: 'Solubility and Saturation Curve of Potassium Nitrate',
        category: 'Physical Chemistry',
        objective: 'Measure the solubility of potassium nitrate (KNO3) in water at various temperatures and plot a solubility curve.',
        theory: 'Dissolution of KNO3 is strongly endothermic (ΔH > 0): KNO3(s) + heat ⇌ K+(aq) + NO3-(aq). According to Le Chatelier’s principle, increasing temperature shifts equilibrium to the right, dramatically enhancing solubility.',
        requiredApparatus: [
          'Boiling tubes',
          'Thermometer (0.1°C readability)',
          'Hot water bath',
          '10 mL Graduated pipette',
          'Glass stirrer'
        ],
        requiredChemicals: [
          { name: 'Potassium Nitrate', amount: '30 g', formula: 'KNO3' },
          { name: 'Distilled Water', amount: '100 mL', formula: 'H2O' }
        ],
        safetyPrecautions: ['Hot water handling safety; potassium nitrate is an oxidizer away from combustibles.'],
        steps: [
          {
            stepNumber: 1,
            title: 'Sample Measurement',
            instruction: 'Weigh 4.0 g KNO3 into boiling tube and add exactly 5.0 mL water.',
            actionType: 'add_chemical',
            hint: 'Record exact water volume with pipette.'
          },
          {
            stepNumber: 2,
            title: 'Heating in Bath',
            instruction: 'Warm tube in hot water bath until all crystals completely dissolve.',
            actionType: 'heat',
            hint: 'Stir gently with thermometer.'
          },
          {
            stepNumber: 3,
            title: 'Recrystallization Temperature Detection',
            instruction: 'Remove tube from bath and observe while cooling; record temperature when first sparkle of crystals appears.',
            actionType: 'observe',
            hint: 'This crystallization temperature defines the saturation limit.'
          }
        ],
        expectedObservations: 'Clear solution sparkles with needle-like white crystals at approximately 32°C for 4g/5mL.',
        resultAndConclusion: 'Constructed an empirical solubility vs temperature graph for KNO3.',
        difficulty: 'Intermediate',
        durationMinutes: 30,
        labSimulationType: 'solubility',
        initialLiquidColor: '#e0f2fe',
        reactionLiquidColor: '#ffffff',
        isPublished: true,
        createdBy: teacherUser._id
      },
      {
        title: 'Separation of Mixtures by Paper Chromatography',
        category: 'Separation & Purification',
        objective: 'Separate and identify individual dye components in commercial black ink using ascending paper chromatography.',
        theory: 'Chromatography relies on differential partitioning of solutes between a stationary phase (cellulose paper) and a mobile phase (solvent mixture). Each dye travels at a characteristic rate defined by its Retention Factor: Rf = distance traveled by component / distance traveled by solvent front.',
        requiredApparatus: ['Whatman No. 1 chromatography paper', 'Developing glass jar with lid', 'Capillary tube', 'Ruler and pencil'],
        requiredChemicals: [
          { name: 'Chromatography Solvent', amount: '50 mL', formula: 'Butanol:Ethanol:Water (4:1:2)' },
          { name: 'Water-soluble Ink samples', amount: '1 mL', formula: 'Black & Blue Inks' }
        ],
        safetyPrecautions: ['Work away from open flames when using organic solvents.'],
        steps: [
          {
            stepNumber: 1,
            title: 'Paper Preparation',
            instruction: 'Draw a faint pencil line 2 cm from paper bottom. Spot ink using fine capillary.',
            actionType: 'observe',
            hint: 'Do not use a ballpoint pen for the baseline.'
          },
          {
            stepNumber: 2,
            title: 'Jar Development',
            instruction: 'Suspend strip vertically into jar with solvent just below baseline; seal lid.',
            actionType: 'pour',
            hint: 'Do not let paper edges touch chamber glass walls.'
          },
          {
            stepNumber: 3,
            title: 'Rf Calculation',
            instruction: 'When solvent reaches 1 cm from top, remove paper, mark solvent front, and measure Rf.',
            actionType: 'observe',
            hint: 'Rf values are dimensionless between 0 and 1.'
          }
        ],
        expectedObservations: 'Black ink separates distinctly into yellow, cyan, and magenta bands.',
        resultAndConclusion: 'Calculated Rf values for individual pigments and identified constituent dyes.',
        difficulty: 'Beginner',
        durationMinutes: 25,
        labSimulationType: 'solubility',
        initialLiquidColor: '#1e293b',
        reactionLiquidColor: '#38bdf8',
        isPublished: true,
        createdBy: teacherUser._id
      },
      {
        title: 'Density Determination of Pure Liquids and Aqueous Solutions',
        category: 'Physical Chemistry',
        objective: 'Determine the density of unknown liquids using a 25 mL pycnometer (specific gravity bottle) and graduated cylinder.',
        theory: 'Density is an intensive physical property: ρ = mass (m) / volume (V). Using a precision pycnometer of calibrated volume eliminates meniscus reading uncertainties.',
        requiredApparatus: ['25 mL Specific Gravity Bottle', 'Analytical Balance', '100 mL Measuring Cylinder'],
        requiredChemicals: [
          { name: 'Pure Ethanol', amount: '50 mL', formula: 'C2H5OH' },
          { name: 'Glycerol Solution', amount: '50 mL', formula: 'C3H8O3' },
          { name: 'Deionized Water', amount: '100 mL', formula: 'H2O' }
        ],
        safetyPrecautions: ['Wear gloves; ensure dry exterior of glass pycnometer before placing on balance.'],
        steps: [
          {
            stepNumber: 1,
            title: 'Empty Bottle Mass',
            instruction: 'Clean, dry, and weigh the empty pycnometer with its capillary stopper.',
            actionType: 'observe',
            hint: 'Record mass to 0.001 g.'
          },
          {
            stepNumber: 2,
            title: 'Liquid Filling',
            instruction: 'Fill with test liquid to brim, insert stopper allowing capillary excess to overflow, wipe dry.',
            actionType: 'pour',
            hint: 'Ensure no air bubbles are trapped inside bottle.'
          },
          {
            stepNumber: 3,
            title: 'Density Calculation',
            instruction: 'Weigh filled bottle and compute ρ = (m_filled - m_empty) / V_bottle.',
            actionType: 'observe',
            hint: 'Compare with standard water density at current temperature.'
          }
        ],
        expectedObservations: 'Water density measures ~0.998 g/cm³, ethanol ~0.789 g/cm³, and glycerol ~1.26 g/cm³.',
        resultAndConclusion: 'Accurately calculated liquid densities within 0.5% error of literature values.',
        difficulty: 'Beginner',
        durationMinutes: 20,
        labSimulationType: 'density',
        initialLiquidColor: '#38bdf8',
        reactionLiquidColor: '#0284c7',
        isPublished: true,
        createdBy: teacherUser._id
      },
      {
        title: 'Redox Titration: Determination of Fe(II) with Standard Potassium Permanganate',
        category: 'Analytical Chemistry',
        objective: 'Standardize potassium permanganate and quantify ferrous iron (Fe2+) content in unknown Mohr’s salt solution.',
        theory: 'MnO4- + 5Fe2+ + 8H+ → Mn2+ + 5Fe3+ + 4H2O. KMnO4 acts as its own self-indicator: deep purple permanganate is reduced to pale pink/colorless Mn2+. At the endpoint, excess drop of KMnO4 yields permanent faint pink color.',
        requiredApparatus: ['50 mL Burette', 'Conical flask', '25 mL Pipette', 'Tile'],
        requiredChemicals: [
          { name: '0.02 M Potassium Permanganate', amount: '100 mL', formula: 'KMnO4' },
          { name: 'Mohr\'s Salt Solution', amount: '75 mL', formula: 'FeSO4·(NH4)2SO4·6H2O' },
          { name: 'Dilute Sulfuric Acid', amount: '50 mL', formula: '2 M H2SO4' }
        ],
        safetyPrecautions: ['Permanganate stains skin and clothes; sulfuric acid is strongly corrosive.'],
        steps: [
          {
            stepNumber: 1,
            title: 'Burette Setup',
            instruction: 'Fill burette with KMnO4; read upper meniscus because dark solution obscures lower boundary.',
            actionType: 'add_chemical',
            hint: 'Keep background well lit to read upper meniscus.'
          },
          {
            stepNumber: 2,
            title: 'Sample Acidification',
            instruction: 'Pipette 25 mL of Mohr’s salt into flask and add one test tube (20 mL) of 2M H2SO4.',
            actionType: 'pour',
            hint: 'Acid prevents precipitation of brown manganese dioxide (MnO2).'
          },
          {
            stepNumber: 3,
            title: 'Titration Endpoint',
            instruction: 'Titrate until permanent faint pink color persists without fading for 30 seconds.',
            actionType: 'titrate',
            hint: 'Swirl continuously while dispensing drops.'
          }
        ],
        expectedObservations: 'Each drop of purple permanganate decolors instantly until final drop leaves persistent pink.',
        resultAndConclusion: 'Calculated exact molarity and mass percentage of Fe(II) ions in sample.',
        difficulty: 'Intermediate',
        durationMinutes: 35,
        labSimulationType: 'titration',
        initialLiquidColor: '#ecfdf5',
        reactionLiquidColor: '#a855f7',
        isPublished: true,
        createdBy: teacherUser._id
      },
      {
        title: 'Flame Test for Identification of Metal Cations (Na⁺, K⁺, Cu²⁺, Ca²⁺, Ba²⁺, Sr²⁺)',
        category: 'Inorganic Chemistry',
        objective: 'Identify characteristic atomic emission flame colors of alkali, alkaline earth, and transition metal cations using a cleaned nichrome wire loop and a non-luminous Bunsen burner flame.',
        theory: 'When metal salts are introduced into a high-temperature Bunsen flame, thermal energy excites ground-state electrons to higher electronic energy levels. Upon returning to their lower energy ground state, electrons emit photons of discrete wavelengths corresponding to ΔE = hc/λ. The emitted wavelengths fall into the visible spectrum, providing a distinct qualitative identification for metal cations: Sodium imparts an intense golden yellow (589 nm), Potassium a delicate lilac/violet (766 nm), Copper a brilliant azure/blue-green, Calcium a brick-red, Barium an apple green, and Strontium a vibrant crimson red.',
        requiredApparatus: [
          'Bunsen Burner with adjustable air collar',
          'Platinum / Nichrome wire loop (24 AWG)',
          'Watch glasses (6 pcs)',
          'Blue cobalt glass filter plates',
          'Dropper bottle',
          'Test tube rack with borosilicate tubes'
        ],
        requiredChemicals: [
          { name: 'Concentrated Hydrochloric Acid (12 M HCl)', amount: '20 mL', formula: 'HCl' },
          { name: 'Sodium Chloride (AR Grade)', amount: '2 g', formula: 'NaCl' },
          { name: 'Potassium Chloride (AR Grade)', amount: '2 g', formula: 'KCl' },
          { name: 'Copper(II) Chloride Dihydrate', amount: '2 g', formula: 'CuCl2·2H2O' },
          { name: 'Calcium Chloride Anhydrous', amount: '2 g', formula: 'CaCl2' },
          { name: 'Barium Chloride Dihydrate', amount: '2 g', formula: 'BaCl2·2H2O' },
          { name: 'Strontium Nitrate', amount: '2 g', formula: 'Sr(NO3)2' }
        ],
        safetyPrecautions: [
          'Wear standard laboratory splash goggles, heat-resistant gloves, and a buttoned lab coat.',
          'Concentrated HCl emits corrosive choking vapors; keep watch glass covered when not in use.',
          'Barium and strontium salts are toxic by ingestion; wash hands thoroughly after handling.',
          'Never touch the red-hot nichrome loop until thoroughly air-cooled.'
        ],
        steps: [
          {
            stepNumber: 1,
            title: 'Cleaning the Nichrome Wire Loop',
            instruction: 'Dip the nichrome wire loop into concentrated HCl in a watch glass and hold in the hottest blue cone of the Bunsen burner flame until no coloration is observed.',
            actionType: 'heat',
            hint: 'Repeated dipping in concentrated HCl forms volatile metal chlorides that burn away completely.'
          },
          {
            stepNumber: 2,
            title: 'Testing Sodium (Na⁺)',
            instruction: 'Moisten the clean loop in HCl, touch a tiny crystal of NaCl, and introduce into the outer non-luminous flame cone. Observe the persistent bright golden-yellow flame.',
            actionType: 'observe',
            hint: 'Sodium D-line emission at 589 nm is so intense that even microscopic dust traces yield bright yellow.'
          },
          {
            stepNumber: 3,
            title: 'Testing Potassium (K⁺) with Cobalt Filter',
            instruction: 'Clean the loop, pick up a speck of KCl, and place in the flame. View the delicate lilac/violet flame through two thicknesses of cobalt blue glass.',
            actionType: 'observe',
            hint: 'Cobalt blue glass selectively absorbs yellow sodium D-line contamination while transmitting potassium lilac (766 nm).'
          },
          {
            stepNumber: 4,
            title: 'Testing Copper, Calcium, Barium & Strontium',
            instruction: 'Repeat the cleaning and flame testing procedure for Cu²⁺ (azure blue-green), Ca²⁺ (brick red), Ba²⁺ (apple green), and Sr²⁺ (crimson red).',
            actionType: 'observe',
            hint: 'Barium produces a brief flash of apple-green; strontium gives a lingering deep crimson red.'
          }
        ],
        expectedObservations: 'NaCl produces an intense persistent golden-yellow flame; KCl yields a soft violet/lilac flame viewed through cobalt glass; CuCl2 emits a vivid azure blue-green flame; CaCl2 shows brick-red; BaCl2 flashes apple-green; and Sr(NO3)2 produces vibrant crimson red.',
        resultAndConclusion: 'Metal cations were successfully distinguished and identified based on their characteristic atomic emission wavelengths.',
        difficulty: 'Beginner',
        durationMinutes: 25,
        labSimulationType: 'flame_test',
        initialLiquidColor: '#38bdf8',
        reactionLiquidColor: '#f59e0b',
        isPublished: true,
        createdBy: teacherUser._id
      },
      {
        title: 'Synthesis and Purification of Aspirin (Acetylsalicylic Acid)',
        category: 'Organic Chemistry',
        objective: 'Synthesize acetylsalicylic acid (aspirin) by esterification of salicylic acid with acetic anhydride using an acid catalyst, and verify purity with iron(III) chloride.',
        theory: 'Salicylic acid contains both a carboxylic acid group and a phenolic hydroxyl (-OH) group. When treated with acetic anhydride in the presence of an acid catalyst (H3PO4 or H2SO4), the phenolic hydroxyl group undergoes nucleophilic acyl substitution: C7H6O3 (Salicylic Acid) + C4H6O3 (Acetic Anhydride) → C9H8O4 (Acetylsalicylic Acid) + CH3COOH (Acetic Acid). Aspirin crystallizes upon adding chilled water and cooling in an ice bath. Purity is verified with neutral FeCl3: unreacted salicylic acid produces a deep purple complex with Fe³⁺, whereas pure aspirin shows no color change.',
        requiredApparatus: [
          '125 mL Erlenmeyer conical flask',
          '250 mL Beaker for hot water bath',
          'Hot plate / Bunsen burner with tripod',
          'Thermometer (0-100°C)',
          'Hirsch / Büchner funnel and filter flask',
          'Whatman No. 1 filter paper',
          'Ice bath basin',
          'Droppers and glass stirring rod'
        ],
        requiredChemicals: [
          { name: 'Salicylic Acid (AR Grade)', amount: '2.0 g', formula: 'C7H6O3' },
          { name: 'Acetic Anhydride', amount: '5.0 mL', formula: '(CH3CO)2O' },
          { name: '85% Phosphoric Acid / Conc. H2SO4', amount: '5 drops', formula: 'H3PO4' },
          { name: 'Chilled Deionized Water', amount: '50 mL', formula: 'H2O' },
          { name: '1% Iron(III) Chloride Solution', amount: '2 mL', formula: 'FeCl3' },
          { name: 'Ethanol (95%)', amount: '10 mL', formula: 'C2H5OH' }
        ],
        safetyPrecautions: [
          'Acetic anhydride is a strong lachrymator and irritates skin and eyes—measure inside the fume hood.',
          'Phosphoric and sulfuric acids cause severe acid burns; handle with chemical-resistant gloves.',
          'Aspirin synthesized in student instructional laboratories is NOT pharmaceutical grade and must never be ingested.'
        ],
        steps: [
          {
            stepNumber: 1,
            title: 'Reaction Mixture Assembly',
            instruction: 'Weigh 2.00 g salicylic acid into a dry 125 mL Erlenmeyer flask. Add 5.0 mL acetic anhydride followed by 5 drops of 85% H3PO4 catalyst.',
            actionType: 'add_chemical',
            hint: 'Swirl the flask gently to wet all solid particles.'
          },
          {
            stepNumber: 2,
            title: 'Controlled Water Bath Heating',
            instruction: 'Immerse the flask in a 75-80°C hot water bath for 15-20 minutes, swirling periodically until all crystalline solids dissolve into a clear homogeneous solution.',
            actionType: 'heat',
            hint: 'Maintain bath temperature strictly between 75°C and 85°C to avoid thermal decomposition.'
          },
          {
            stepNumber: 3,
            title: 'Hydrolysis of Excess Anhydride & Crystallization',
            instruction: 'Remove flask from bath, carefully add 2 mL cold water (vigorous vapor), then add 40 mL ice-cold water, and chill in an ice bath for 15 minutes to precipitate crystals.',
            actionType: 'pour',
            hint: 'Scratching the inside glass wall with a glass rod induces rapid crystal nucleation.'
          },
          {
            stepNumber: 4,
            title: 'Filtration and Iron(III) Purity Test',
            instruction: 'Filter the pure white needle crystals on a Büchner funnel under suction. Dissolve a micro-crystal in 1 mL water and add 1 drop 1% FeCl3 solution; absence of purple color confirms complete reaction.',
            actionType: 'observe',
            hint: 'Unreacted salicylic acid contains free phenolic -OH which gives an intense violet complex [Fe(salicylate)]⁺.'
          }
        ],
        expectedObservations: 'Dense white crystalline needles of acetylsalicylic acid precipitate upon chilling in ice water. The FeCl3 purity test remains clear/pale amber for pure aspirin, contrasting with intense deep purple for the starting material.',
        resultAndConclusion: 'Successfully synthesized pure acetylsalicylic acid with high yield (>80%) and confirmed absence of unreacted phenolic impurities via the iron(III) chloride test.',
        difficulty: 'Intermediate',
        durationMinutes: 45,
        labSimulationType: 'crystallization',
        initialLiquidColor: '#f8fafc',
        reactionLiquidColor: '#ffffff',
        isPublished: true,
        createdBy: teacherUser._id
      },
      {
        title: 'Fischer Esterification: Synthesis of Ethyl Acetate (Sweet Fruity Ester)',
        category: 'Organic Chemistry',
        objective: 'Synthesize ethyl acetate by acid-catalyzed condensation of ethanol and glacial acetic acid, and identify the product by its characteristic sweet fruity odor and phase separation.',
        theory: 'Fischer esterification is an equilibrium reaction between a carboxylic acid and an alcohol in the presence of concentrated sulfuric acid catalyst (acting both as a Brønsted acid catalyst and a dehydrating agent): CH3COOH(l) + CH3CH2OH(l) ⇌ CH3COOCH2CH3(l) + H2O(l). Concentrated H2SO4 protonates the carbonyl oxygen of acetic acid, rendering the carbonyl carbon electrophilic toward nucleophilic attack by the ethanol oxygen. Neutralizing unreacted acid with sodium carbonate releases CO2 fizz and salting out reveals an immiscible upper organic layer.',
        requiredApparatus: [
          'Hard glass boiling tube / 50 mL round-bottom flask',
          '250 mL Beaker for warm water bath',
          'Bunsen burner with tripod and wire gauze',
          'Thermometer (0-100°C)',
          '100 mL Beaker containing cold water',
          'Droppers and test tube clamp'
        ],
        requiredChemicals: [
          { name: 'Glacial Acetic Acid (AR Grade)', amount: '3.0 mL', formula: 'CH3COOH' },
          { name: 'Absolute Ethanol (99.5%)', amount: '3.0 mL', formula: 'C2H5OH' },
          { name: 'Concentrated Sulfuric Acid', amount: '1.0 mL', formula: 'H2SO4' },
          { name: '10% Sodium Carbonate Solution', amount: '50 mL', formula: 'Na2CO3' },
          { name: 'Deionized Water', amount: '100 mL', formula: 'H2O' }
        ],
        safetyPrecautions: [
          'Ethanol and ethyl acetate are flammable volatile liquids—heat ONLY in a water bath, NEVER directly over an open flame.',
          'Concentrated H2SO4 is highly exothermic when mixed; add dropwise down the side of the tube with swirling.',
          'Never inhale vapors deeply; gently waft the aromatic fruity ester toward your nose.'
        ],
        steps: [
          {
            stepNumber: 1,
            title: 'Reagent Combination',
            instruction: 'In a dry boiling tube, mix 3.0 mL absolute ethanol and 3.0 mL glacial acetic acid. Add 1.0 mL concentrated H2SO4 dropwise down the tube wall while constantly swirling.',
            actionType: 'add_chemical',
            hint: 'The tube warms up noticeably upon adding sulfuric acid due to hydration enthalpy.'
          },
          {
            stepNumber: 2,
            title: 'Water Bath Reflux Heating',
            instruction: 'Place the boiling tube in a 65-70°C water bath for 10-12 minutes to drive the reversible esterification equilibrium toward products.',
            actionType: 'heat',
            hint: 'Do not allow the bath temperature to exceed 75°C to minimize evaporative loss of ethanol and ethyl acetate.'
          },
          {
            stepNumber: 3,
            title: 'Pouring into Cold Alkaline Water',
            instruction: 'Pour the reaction mixture into a beaker containing 50 mL cold 10% sodium carbonate solution. Observe vigorous bubbling of CO2 gas neutralizing unreacted acids.',
            actionType: 'pour',
            hint: 'Sodium carbonate converts acetic acid and H2SO4 to water-soluble sodium salts, leaving the ester neutral.'
          },
          {
            stepNumber: 4,
            title: 'Phase Separation & Odor Evaluation',
            instruction: 'Allow the mixture to settle. Observe the clear upper organic ester layer floating on water. Waft the pleasant sweet fruity fragrance toward nose.',
            actionType: 'observe',
            hint: 'Ethyl acetate has a density of 0.902 g/cm³, so it forms the top immiscible phase.'
          }
        ],
        expectedObservations: 'Vigorous effervescence of CO2 occurs upon pouring into sodium carbonate solution. A distinct clear organic layer floats on top, giving off an unmistakable sweet, fruity, pear-like fragrance of ethyl acetate.',
        resultAndConclusion: 'Successfully synthesized ethyl acetate via Fischer esterification and verified the ester functional group through phase separation and distinctive pleasant fragrance.',
        difficulty: 'Beginner',
        durationMinutes: 30,
        labSimulationType: 'esterification',
        initialLiquidColor: '#f1f5f9',
        reactionLiquidColor: '#38bdf8',
        isPublished: true,
        createdBy: teacherUser._id
      },
      {
        title: 'Determination of Total Hardness in Water by Complexometric EDTA Titration',
        category: 'Analytical Chemistry',
        objective: 'Quantify the total hardness (Ca²⁺ and Mg²⁺ concentration expressed in ppm of CaCO3) in a water sample using standard 0.010 M disodium EDTA with Eriochrome Black T indicator.',
        theory: 'Water hardness is caused by dissolved polyvalent metal cations, primarily Ca²⁺ and Mg²⁺. EDTA (ethylenediaminetetraacetic acid, H4Y) is a hexadentate chelating agent that forms extremely stable 1:1 octahedral complexes with metal cations: Ca²⁺ + [H2Y]²⁻ → [CaY]²⁻ + 2H⁺ (Kf = 5.0×10¹⁰). At pH 10 (buffered with NH4Cl + NH4OH), Eriochrome Black T (EBT) binds Mg²⁺ to form a wine-red complex [Mg-EBT]⁻. As EDTA is added, it binds free Ca²⁺ first, then displaces EBT from Mg²⁺ due to higher stability constant. At the endpoint, free EBT is liberated, producing a sharp color change from wine-red to clear sky blue.',
        requiredApparatus: [
          '50 mL Burette with PTFE stopcock & retort stand',
          '250 mL Conical flasks (3 pcs)',
          '50 mL Volumetric pipette',
          '10 mL Measuring cylinder',
          'Droppers',
          'White ceramic titration tile'
        ],
        requiredChemicals: [
          { name: 'Standard Disodium EDTA Solution', amount: '100 mL', formula: '0.0100 M Na2H2Y·2H2O' },
          { name: 'Water Sample (Tap/Well Water)', amount: '150 mL', formula: 'Aqueous Ca²⁺ / Mg²⁺' },
          { name: 'Ammonium Chloride - Ammonia Buffer', amount: '20 mL', formula: 'pH 10.0 Buffer' },
          { name: 'Eriochrome Black T (EBT) Indicator', amount: '0.1 g / 5 mL', formula: 'C20H12N3NaO7S' },
          { name: 'Deionized Water', amount: '200 mL', formula: 'H2O' }
        ],
        safetyPrecautions: [
          'Ammonia buffer emits pungent choking vapors; prepare and dispense in a well-ventilated space.',
          'Standard safety goggles and gloves are required.',
          'Perform titration slowly dropwise near the equivalence point to avoid overshooting the sky-blue transition.'
        ],
        steps: [
          {
            stepNumber: 1,
            title: 'Sample Pipetting & Buffering',
            instruction: 'Pipette exactly 50.0 mL of hard water sample into a clean 250 mL conical flask. Add 2.0 mL ammonia buffer (pH 10) to maintain optimal chelation pH.',
            actionType: 'pour',
            hint: 'A pH of 10.0 is critical: lower pH protonates EDTA, while higher pH precipitates Mg(OH)2.'
          },
          {
            stepNumber: 2,
            title: 'Indicator Addition',
            instruction: 'Add 3-4 drops of Eriochrome Black T indicator to the flask. Swirl to develop a distinct wine-red coloration.',
            actionType: 'add_chemical',
            hint: 'Wine-red color confirms formation of the [Mg-EBT]⁻ indicator chelate.'
          },
          {
            stepNumber: 3,
            title: 'Titration to Sky-Blue Endpoint',
            instruction: 'Titrate with standardized 0.0100 M EDTA solution from the burette with continuous swirling until the wine-red color transitions sharply to pure steel/sky blue with no reddish tint remaining.',
            actionType: 'titrate',
            hint: 'Near endpoint, solution shifts to violet; add drop-by-drop until a pure sky-blue color persists.'
          },
          {
            stepNumber: 4,
            title: 'Calculation of Total Hardness',
            instruction: 'Record burette volume. Calculate Total Hardness (ppm CaCO3) = (V_EDTA × M_EDTA × 100.09 × 1000) / V_sample.',
            actionType: 'observe',
            hint: 'Concordant titres should agree within ±0.10 mL.'
          }
        ],
        expectedObservations: 'The initial wine-red solution shifts gradually to violet as EDTA titrates free metal ions, and then one single drop triggers an instantaneous, permanent color transition to steel sky blue.',
        resultAndConclusion: 'Determined total water hardness with precision: a 50 mL sample requiring 14.20 mL of 0.0100 M EDTA corresponds to 284.3 ppm (mg/L) of CaCO3 equivalent hardness (moderately hard water).',
        difficulty: 'Intermediate',
        durationMinutes: 35,
        labSimulationType: 'titration',
        initialLiquidColor: '#991b1b',
        reactionLiquidColor: '#0284c7',
        isPublished: true,
        createdBy: teacherUser._id
      },
      {
        title: 'Calorimetric Determination of the Enthalpy of Neutralization of Strong Acid & Base',
        category: 'Physical Chemistry',
        objective: 'Determine the molar heat (enthalpy) of neutralization (ΔH_neut) of hydrochloric acid (HCl) by sodium hydroxide (NaOH) using a polystyrene cup calorimeter.',
        theory: 'When a strong acid neutralizes a strong base in dilute aqueous solution, both are completely dissociated, so the net ionic reaction is simply: H⁺(aq) + OH⁻(aq) → H2O(l) + ΔH_neut. This reaction is exothermic and has a theoretical standard enthalpy of -57.32 kJ/mol. The heat released (q_rxn) warms the solution and calorimeter: q_rxn = -(m_soln · c_soln · ΔT + C_cal · ΔT), where c_soln ≈ 4.184 J/(g·°C) and ΔT = T_final - T_initial. Molar enthalpy ΔH_neut = q_rxn / n_water.',
        requiredApparatus: [
          'Polystyrene coffee-cup calorimeter with insulated lid',
          'Precision digital thermometer (±0.05°C readability)',
          '100 mL Graduated measuring cylinders (2 pcs)',
          '250 mL Glass beakers',
          'Magnetic stirrer & PTFE stir bar',
          'Digital stopwatch'
        ],
        requiredChemicals: [
          { name: '1.00 M Hydrochloric Acid (Standardized)', amount: '50.0 mL', formula: 'HCl' },
          { name: '1.00 M Sodium Hydroxide (Standardized)', amount: '50.0 mL', formula: 'NaOH' },
          { name: 'Deionized Water', amount: '150 mL', formula: 'H2O' }
        ],
        safetyPrecautions: [
          '1.0 M acid and alkali solutions cause eye and skin irritation—wear goggles and nitrile gloves.',
          'Ensure continuous gentle stirring without splashing droplets against calorimeter lid.'
        ],
        steps: [
          {
            stepNumber: 1,
            title: 'Thermal Equilibration',
            instruction: 'Measure exactly 50.0 mL of 1.00 M HCl into the calorimeter cup. In a separate cylinder, measure 50.0 mL of 1.00 M NaOH. Record initial temperatures of both solutions until they agree within 0.1°C (T_initial).',
            actionType: 'observe',
            hint: 'Ensuring thermal equilibrium eliminates systematic initial temperature offset errors.'
          },
          {
            stepNumber: 2,
            title: 'Mixing Solutions & Lid Closure',
            instruction: 'Rapidly pour the 50.0 mL NaOH into the calorimeter cup, immediately replace the insulated lid, insert the thermometer, and start stirring.',
            actionType: 'pour',
            hint: 'Complete the addition within 2 seconds to minimize heat exchange with the surroundings.'
          },
          {
            stepNumber: 3,
            title: 'Monitoring Temperature Rise',
            instruction: 'Record temperature readings every 15 seconds for 3 minutes until the maximum peak temperature (T_max) is reached and begins a slight downward cooling trend.',
            actionType: 'observe',
            hint: 'Plotting a temperature vs time graph allows extrapolation back to time zero for precise ΔT.'
          },
          {
            stepNumber: 4,
            title: 'Calculating Molar Enthalpy of Neutralization',
            instruction: 'Compute ΔT = T_max - T_initial. Calculate heat released q = (100.0 g) × (4.184 J/g°C) × ΔT. Molar enthalpy ΔH_neut = -q / 0.050 mol.',
            actionType: 'observe',
            hint: 'Moles of water formed = 0.0500 L × 1.00 mol/L = 0.0500 mol.'
          }
        ],
        expectedObservations: 'Upon mixing, the solution temperature rises rapidly from 25.0°C to approximately 31.7°C (a ΔT of +6.7°C) within 45 seconds, showing a clear, smooth exothermic plateau.',
        resultAndConclusion: 'Measured molar enthalpy of neutralization ΔH_neut = -56.1 kJ/mol, in close agreement with the theoretical value of -57.3 kJ/mol (2.1% experimental error).',
        difficulty: 'Intermediate',
        durationMinutes: 30,
        labSimulationType: 'calorimetry',
        initialLiquidColor: '#38bdf8',
        reactionLiquidColor: '#f97316',
        isPublished: true,
        createdBy: teacherUser._id
      },
      {
        title: 'Single Displacement Reactions and the Electrochemical Reactivity Series',
        category: 'Inorganic Chemistry',
        objective: 'Investigate metal displacement reactions by placing iron (Fe) and zinc (Zn) into aqueous copper(II) sulfate (CuSO4), demonstrating redox stoichiometry and electrochemical reactivity.',
        theory: 'In a single displacement redox reaction, a more reactive metal (higher oxidation potential / more negative standard reduction potential E°) displaces a less reactive metal cation from solution: Fe(s) + Cu²⁺(aq) → Fe²⁺(aq) + Cu(s) (E°_cell = +0.78 V) and Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s) (E°_cell = +1.10 V). Thermodynamically spontaneous (ΔG° < 0), the blue Cu²⁺(aq) ions absorb two electrons from the sacrificial metal atom to deposit as reddish-brown metallic copper sponge/plating, while iron enters solution as pale green Fe²⁺(aq) or zinc as colorless Zn²⁺(aq). The reaction is noticeably exothermic.',
        requiredApparatus: [
          '100 mL Glass beakers (3 pcs)',
          'Emery paper / sandpaper',
          'Metal tongs / forceps',
          'Digital laboratory thermometer',
          'Glass stirring rod',
          'Wash bottle'
        ],
        requiredChemicals: [
          { name: '0.50 M Copper(II) Sulfate Solution', amount: '80 mL', formula: 'CuSO4·5H2O' },
          { name: 'Iron Nails / Clean Steel Filings', amount: '5 g', formula: 'Fe' },
          { name: 'Zinc Granules (AR Grade)', amount: '5 g', formula: 'Zn' },
          { name: 'Deionized Water', amount: '100 mL', formula: 'H2O' }
        ],
        safetyPrecautions: [
          'Copper sulfate is toxic to aquatic life; do not wash heavy metal residue down the municipal sink.',
          'Wear standard laboratory eyewear and gloves.',
          'Sandpaper metal strips carefully to avoid cutting skin on sharp metal edges.'
        ],
        steps: [
          {
            stepNumber: 1,
            title: 'Surface Polishing & Beaker Setup',
            instruction: 'Polish an iron nail and zinc granules with sandpaper to remove passivating oxide coatings. Pour 40 mL of deep blue 0.5 M CuSO4 into two separate 100 mL beakers. Note initial temperature (25.0°C).',
            actionType: 'pour',
            hint: 'Removing surface metal oxide is essential for direct galvanic electron transfer.'
          },
          {
            stepNumber: 2,
            title: 'Iron Displacement in CuSO4',
            instruction: 'Submerge the clean iron nail into beaker 1. Observe immediate deposition of a reddish-brown metallic copper crust on the nail within 30 seconds.',
            actionType: 'add_chemical',
            hint: 'Iron atoms lose 2 electrons to form soluble Fe²⁺ ions while Cu²⁺ is reduced to Cu(s).'
          },
          {
            stepNumber: 3,
            title: 'Zinc Displacement in CuSO4',
            instruction: 'Add zinc granules to beaker 2. Observe rapid spongy black/red copper deposition and an exothermic temperature rise of +6°C to +8°C.',
            actionType: 'add_chemical',
            hint: 'Zinc has a higher driving force (E° = +1.10 V) than iron (E° = +0.78 V), resulting in a faster rate.'
          },
          {
            stepNumber: 4,
            title: 'Solution Decolorization Inspection',
            instruction: 'Allow both beakers to sit for 15 minutes. Observe the deep blue color fade: beaker 1 turns pale sea-green (Fe²⁺), and beaker 2 becomes completely clear and colorless (Zn²⁺).',
            actionType: 'observe',
            hint: 'Color loss is directly proportional to the consumption of hydrated [Cu(H2O)6]²⁺ ions.'
          }
        ],
        expectedObservations: 'A bright reddish-brown coating of metallic copper forms on both metal samples. The azure blue copper sulfate solution fades over 15 minutes: turning pale light green in the iron beaker, and completely colorless in the zinc beaker, accompanied by a noticeable temperature increase.',
        resultAndConclusion: 'Demonstrated single displacement reactions and verified the activity series: Zinc > Iron > Copper, consistent with standard reduction potentials.',
        difficulty: 'Beginner',
        durationMinutes: 25,
        labSimulationType: 'redox_displacement',
        initialLiquidColor: '#0284c7',
        reactionLiquidColor: '#10b981',
        isPublished: true,
        createdBy: teacherUser._id
      },
      {
        title: 'Catalytic Decomposition of Hydrogen Peroxide & Chemical Kinetics ("Elephant Toothpaste")',
        category: 'Chemical Kinetics',
        objective: 'Study the heterogeneous and homogeneous catalytic decomposition of hydrogen peroxide (H2O2) into water and oxygen gas using manganese dioxide (MnO2) and potassium iodide (KI).',
        theory: 'Hydrogen peroxide thermodynamically tends to disproportionate into water and oxygen: 2H2O2(aq) → 2H2O(l) + O2(g) (ΔH = -196 kJ/mol, ΔG = -234 kJ/mol). However, the uncatalyzed reaction has a high activation energy (Ea ≈ 75 kJ/mol) and proceeds imperceptibly slowly at room temperature. Adding a catalyst like MnO2(s) or I⁻(aq) provides an alternate reaction pathway with substantially lower activation energy (Ea ≈ 49 kJ/mol with iodide, 56 kJ/mol with MnO2). The reaction produces rapid effervescence of O2 gas that vigorously foams when liquid detergent is added, accompanied by a sharp exothermic temperature spike.',
        requiredApparatus: [
          '250 mL Graduated measuring cylinder / conical flask',
          'Large plastic containment tray',
          'Digital thermometer',
          'Wooden splints and lighter for oxygen test',
          'Spatula and dropper'
        ],
        requiredChemicals: [
          { name: 'Hydrogen Peroxide (6% or 30% H2O2)', amount: '30 mL', formula: 'H2O2' },
          { name: 'Manganese Dioxide Powder (AR Grade)', amount: '0.5 g', formula: 'MnO2' },
          { name: '1.0 M Potassium Iodide Solution', amount: '5 mL', formula: 'KI' },
          { name: 'Liquid Dishwashing Detergent', amount: '5 mL', formula: 'Surfactant Solution' },
          { name: 'Food Coloring (Optional)', amount: '2 drops', formula: 'Dye' }
        ],
        safetyPrecautions: [
          '30% H2O2 is a strong oxidizer and produces painful skin burns and blanching—wear nitrile gloves and safety goggles.',
          'The rapid catalytic decomposition is strongly exothermic (>60°C); do not touch the hot cylinder or foam directly with bare hands.',
          'Perform experiment strictly inside the containment tray.'
        ],
        steps: [
          {
            stepNumber: 1,
            title: 'Reaction Vessel Preparation',
            instruction: 'Place the 250 mL cylinder in the center of the plastic containment tray. Add 30 mL hydrogen peroxide solution and 5 mL liquid detergent. Swirl gently to mix without creating premature foam.',
            actionType: 'pour',
            hint: 'Detergent traps the rapidly escaping oxygen gas into billions of micro-bubbles, forming dense foam.'
          },
          {
            stepNumber: 2,
            title: 'Adding the Catalyst',
            instruction: 'Rapidly add 0.5 g MnO2 powder (or 5 mL 1.0 M KI solution) into the cylinder, swirl once, and immediately step back.',
            actionType: 'add_chemical',
            hint: 'The catalyst provides an alternate pathway with much lower activation energy.'
          },
          {
            stepNumber: 3,
            title: 'Foam Eruption & Thermal Surge',
            instruction: 'Observe the instantaneous erupting geyser of dense warm foam rising high out of the cylinder, steam generation, and a temperature jump to >60°C.',
            actionType: 'observe',
            hint: 'The high volume expansion is driven by oxygen gas generation and heat vaporizing water into steam.'
          },
          {
            stepNumber: 4,
            title: 'Glowing Splint Confirmatory Test for Oxygen',
            instruction: 'Light a wooden splint, blow out the flame to leave a glowing red ember, and insert into the escaping foam. The ember reignites with a bright yellow flame, confirming oxygen gas (O2).',
            actionType: 'observe',
            hint: 'Oxygen supports combustion; pure O2 gas rapidly accelerates combustion of the glowing wood ember.'
          }
        ],
        expectedObservations: 'An instantaneous, explosive eruption of thick, steamy warm foam surges out of the cylinder within 2 seconds. The temperature increases dramatically (+30°C to +40°C), and a glowing splint bursts into flame inside the rising oxygen bubbles.',
        resultAndConclusion: 'Proved that catalysts vastly accelerate reaction velocity by lowering activation energy without being consumed. Confirmed O2 gas evolution via the glowing splint test.',
        difficulty: 'Beginner',
        durationMinutes: 20,
        labSimulationType: 'precipitation',
        initialLiquidColor: '#e0f2fe',
        reactionLiquidColor: '#f59e0b',
        isPublished: true,
        createdBy: teacherUser._id
      },
      {
        title: 'Diagnostic Functional Group Tests for Aldehydes: Tollens\' Silver Mirror & Fehling\'s Reaction',
        category: 'Organic Chemistry',
        objective: 'Distinguish aldehydes (reducing agents) from ketones and characterize reducing carbohydrates (glucose) using Tollens\' ammoniacal silver reagent and Fehling\'s alkaline cupric tartrate solution.',
        theory: 'Aldehydes possess a carbonyl hydrogen (R-CHO) that makes them readily oxidizable to carboxylic acids (R-COOH), whereas ketones (R-CO-R\') lack an alpha-hydrogen and resist oxidation under mild conditions. Tollens\' Reagent contains diamminesilver(I) cation [Ag(NH3)2]⁺. In alkaline medium, aldehyde reduces Ag⁺ to metallic silver (Ag⁰), which deposits on clean glass walls as a brilliant, reflective silver mirror: RCHO + 2[Ag(NH3)2]⁺ + 3OH⁻ → RCOO⁻ + 2Ag(s)↓ + 4NH3 + 2H2O. Fehling\'s test (alkaline Cu²⁺ bistartrate) is reduced by aliphatic aldehydes and aldose sugars to a characteristic brick-red precipitate of cuprous oxide: RCHO + 2Cu²⁺ + 5OH⁻ → RCOO⁻ + Cu2O(s)↓ (brick-red) + 3H2O.',
        requiredApparatus: [
          'Borosilicate glass test tubes (new and grease-free)',
          'Test tube holder and wooden rack',
          '250 mL Glass beaker for boiling water bath',
          'Bunsen burner with tripod and wire gauze',
          'Droppers and wash bottle'
        ],
        requiredChemicals: [
          { name: '0.10 M Silver Nitrate Solution', amount: '10 mL', formula: 'AgNO3' },
          { name: '2.0 M Sodium Hydroxide Solution', amount: '10 mL', formula: 'NaOH' },
          { name: '2.0 M Aqueous Ammonia', amount: '15 mL', formula: 'NH4OH' },
          { name: 'Fehling\'s Solution A (Aqueous CuSO4)', amount: '10 mL', formula: 'CuSO4·5H2O' },
          { name: 'Fehling\'s Solution B (Alkaline Tartrate)', amount: '10 mL', formula: 'KNaC4H4O6 in NaOH' },
          { name: '5% D-Glucose Solution', amount: '15 mL', formula: 'C6H12O6' },
          { name: 'Deionized Water', amount: '100 mL', formula: 'H2O' }
        ],
        safetyPrecautions: [
          'Silver nitrate stains skin and clothing black upon exposure to light; wear nitrile gloves.',
          'TOLLENS\' REAGENT MUST BE PREPARED FRESH AND RINSED DOWN DRAIN IMMEDIATELY AFTER USE; never store or let dry, as highly explosive silver fulminate / silver nitride (Ag3N) can form.',
          'Use a warm water bath; never heat test tubes directly with open burner flame.'
        ],
        steps: [
          {
            stepNumber: 1,
            title: 'Fresh Preparation of Tollens\' Reagent',
            instruction: 'In a scrupulously clean test tube, add 2.0 mL 0.1 M AgNO3 and 1 drop 2.0 M NaOH (brown Ag2O precipitate forms). Add dilute NH4OH drop-by-drop with constant swirling just until the precipitate completely dissolves into clear [Ag(NH3)2]⁺.',
            actionType: 'add_chemical',
            hint: 'Avoid excess ammonia, which reduces the reagent sensitivity.'
          },
          {
            stepNumber: 2,
            title: 'Silver Mirror Formation',
            instruction: 'Add 1.0 mL 5% glucose solution to the Tollens\' reagent tube. Immerse in a 65°C warm water bath without shaking. Within 2-3 minutes, observe a lustrous metallic silver mirror coating the inner glass wall.',
            actionType: 'heat',
            hint: 'Do not disturb or agitate the tube; keeping it still ensures a smooth mirror plating rather than black silver precipitate.'
          },
          {
            stepNumber: 3,
            title: 'Fehling\'s Reagent Preparation',
            instruction: 'In a second clean test tube, mix 1.0 mL Fehling\'s Solution A and 1.0 mL Fehling\'s Solution B to produce a deep royal blue alkaline cupric bistartrate solution.',
            actionType: 'add_chemical',
            hint: 'Tartrate ligands prevent copper(II) from precipitating out as insoluble Cu(OH)2 in alkaline medium.'
          },
          {
            stepNumber: 4,
            title: 'Fehling\'s Test & Cuprous Oxide Reduction',
            instruction: 'Add 1.0 mL 5% glucose solution to the Fehling\'s tube and warm in a boiling water bath for 3 minutes. Observe color progression from blue to green to yellow, and finally a heavy brick-red precipitate of Cu2O.',
            actionType: 'observe',
            hint: 'Cuprous oxide (Cu2O) has Cu in +1 oxidation state and is insoluble in water.'
          }
        ],
        expectedObservations: 'Tollens\' test plates the glass tube with a brilliant, reflective, museum-grade metallic silver mirror. Fehling\'s test transitions from transparent deep royal blue into an opaque brick-red precipitate of cuprous oxide.',
        resultAndConclusion: 'Successfully validated reducing aldehyde functional groups and confirmed positive diagnostic response for D-glucose via Tollens\' and Fehling\'s redox reactions.',
        difficulty: 'Intermediate',
        durationMinutes: 30,
        labSimulationType: 'precipitation',
        initialLiquidColor: '#e0f2fe',
        reactionLiquidColor: '#cbd5e1',
        isPublished: true,
        createdBy: teacherUser._id
      }
    ];

    const seededExperiments = await Experiment.insertMany(experimentsData);
    console.log(`[Seed] Seeded ${seededExperiments.length} detailed practical experiments.`);

    // 5. Seed Quizzes for Experiments
    const quizzesData = [
      {
        title: 'Acid-Base Titration Mastery Quiz',
        description: 'Test your understanding of titration calculations, indicators, and equivalence points.',
        experimentId: seededExperiments[0]._id,
        category: 'Acid-Base Chemistry',
        difficulty: 'Intermediate',
        durationMinutes: 10,
        passingScorePercent: 60,
        questions: [
          {
            questionText: 'What is the color of phenolphthalein indicator in a solution with pH 3.0?',
            options: ['Pink', 'Colorless', 'Yellow', 'Blue'],
            correctOptionIndex: 1,
            explanation: 'Phenolphthalein is completely colorless below pH 8.2 and turns pink in alkaline conditions above pH 8.2.',
            points: 1
          },
          {
            questionText: 'During a titration, why should air bubbles in the burette tip be eliminated prior to taking the initial reading?',
            options: [
              'They react chemically with the acid',
              'They create a false high delivery volume measurement',
              'They dissolve the glass burette',
              'They accelerate the indicator reaction'
            ],
            correctOptionIndex: 1,
            explanation: 'If the tip has an air bubble that fills during titration, that liquid volume is counted as delivered to the flask, causing a positive volume error.',
            points: 1
          },
          {
            questionText: 'What is the theoretical pH at the equivalence point of a strong acid - strong base titration at 25°C?',
            options: ['pH 4.0', 'pH 7.0', 'pH 9.5', 'pH 14.0'],
            correctOptionIndex: 1,
            explanation: 'The salt formed (e.g. NaCl) does not undergo hydrolysis, so [H+] = [OH-] = 1.0 x 10^-7 M, giving neutral pH 7.0.',
            points: 1
          },
          {
            questionText: 'If 25.0 mL of 0.10 M HCl requires 20.0 mL of NaOH solution for complete neutralization, what is the molarity of the NaOH?',
            options: ['0.08 M', '0.125 M', '0.10 M', '0.25 M'],
            correctOptionIndex: 1,
            explanation: 'M1V1 = M2V2 => (0.10 M * 25.0 mL) = (M2 * 20.0 mL) => M2 = 2.5 / 20.0 = 0.125 M.',
            points: 1
          }
        ],
        createdBy: teacherUser._id
      },
      {
        title: 'Laboratory Safety and Equipment Protocols',
        description: 'Fundamental safety precautions, SDS guidelines, and correct handling of chemical apparatus.',
        category: 'Safety & Regulations',
        difficulty: 'Beginner',
        durationMinutes: 12,
        passingScorePercent: 70,
        questions: [
          {
            questionText: 'What is the first and most critical action when concentrated acid splashes into a student\'s eye?',
            options: [
              'Neutralize immediately with 1M sodium hydroxide',
              'Flush eyes immediately with continuous eyewash water for at least 15 minutes',
              'Wipe eye with a paper towel and continue experiment',
              'Cover eyes with a dry bandage'
            ],
            correctOptionIndex: 1,
            explanation: 'Never attempt chemical neutralization in eyes. Immediate, continuous flushing with water for 15+ minutes is vital to prevent permanent corneal burns.',
            points: 1
          },
          {
            questionText: 'Which flame on a Bunsen burner is hottest and non-luminous, suitable for clean heating?',
            options: [
              'Yellow waving flame with air-hole fully closed',
              'Roaring blue flame with air-hole fully open',
              'Silent orange flame with gas half closed',
              'Red smoky flame'
            ],
            correctOptionIndex: 1,
            explanation: 'Opening the air-collar allows full oxygen premixing for complete combustion, creating a roaring non-luminous blue heating flame with temperatures above 1100°C.',
            points: 1
          },
          {
            questionText: 'What is the correct protocol when diluting concentrated sulfuric acid with water?',
            options: [
              'Always pour water rapidly into concentrated acid',
              'Always add concentrated acid slowly down the side into water with constant stirring',
              'Mix equal volumes at once in a plastic container',
              'Boil water before adding acid'
            ],
            correctOptionIndex: 1,
            explanation: 'Remember "AAA - Always Add Acid". Hydration of sulfuric acid is intensely exothermic; adding water to acid causes boiling, steam pockets, and violent acid ejection.',
            points: 1
          }
        ],
        createdBy: teacherUser._id
      },
      {
        title: 'Advanced Redox Permanganometry & Stoichiometry (Challenging)',
        description: 'Collegiate analytical evaluation covering autocatalytic reaction dynamics, secondary standards, error analysis in acidic vs neutral media, and multi-step iron ore percentage calculations.',
        experimentId: seededExperiments[9] ? seededExperiments[9]._id : seededExperiments[0]._id,
        category: 'Analytical Chemistry',
        difficulty: 'Hard',
        durationMinutes: 20,
        passingScorePercent: 70,
        questions: [
          {
            questionText: 'In the standardization of KMnO4 against sodium oxalate (Na2C2O4), the reaction initially proceeds very slowly and requires heating to ~60-70°C, but then accelerates rapidly without further heating. What accounts for this kinetic phenomenon?',
            options: [
              'Thermal expansion of permanganate ions decreases their activation barrier',
              'Auto-catalysis by Mn²⁺ ions formed as the reaction proceeds',
              'Atmospheric oxygen dissolves and acts as a secondary oxidizing agent',
              'Oxalate decomposes thermally into free radical carbon dioxide'
            ],
            correctOptionIndex: 1,
            explanation: 'The reduction of MnO4⁻ to Mn²⁺ is auto-catalyzed by Mn²⁺ (or intermediate Mn³⁺ complexes). Once the initial traces of Mn²⁺ are formed, they coordinate with oxalate to form reactive complexes that rapidly undergo intramolecular redox, greatly accelerating the overall rate.',
            points: 2
          },
          {
            questionText: 'Why is concentrated or dilute Hydrochloric acid (HCl) strictly avoided as the acidifying medium in potassium permanganate titrations of Fe²⁺?',
            options: [
              'Cl⁻ precipitates with Fe²⁺ to form insoluble FeCl2',
              'Cl⁻ ions are oxidized by MnO4⁻ to toxic chlorine gas (Cl2), consuming excess titrant',
              'HCl causes immediate irreversible polymerization of permanganate',
              'Cl⁻ hydrolyzes water to form excess hydroxide ions'
            ],
            correctOptionIndex: 1,
            explanation: 'Standard reduction potential of MnO4⁻/Mn²⁺ (+1.51 V) is high enough to oxidize chloride ions (Cl⁻/Cl2 is +1.36 V). This side reaction consumes additional KMnO4, causing a falsely high titrant volume. Dilute sulfuric acid (H2SO4) is used instead because SO4²⁻ cannot be oxidized further.',
            points: 2
          },
          {
            questionText: 'A 1.250 g sample of an iron ore is dissolved in acid, all iron is quantitatively reduced to Fe²⁺, and titrated with 0.0250 M KMnO4 solution in acidic medium. Exactly 28.40 mL of titrant is required to reach the faint permanent pink endpoint. What is the mass percentage of iron (M = 55.85 g/mol) in the ore sample? (Reaction: 5 Fe²⁺ + MnO4⁻ + 8 H⁺ → 5 Fe³⁺ + Mn²⁺ + 4 H2O)',
            options: [
              '15.86%',
              '23.79%',
              '31.72%',
              '7.93%'
            ],
            correctOptionIndex: 0,
            explanation: 'Moles of MnO4⁻ = 0.0250 M * 0.02840 L = 7.10 * 10⁻⁴ mol. From 1:5 stoichiometry, moles of Fe²⁺ = 5 * 7.10 * 10⁻⁴ = 3.55 * 10⁻³ mol. Mass of Fe = 3.55 * 10⁻³ mol * 55.85 g/mol = 0.19827 g. Mass percentage = (0.19827 g / 1.250 g) * 100% = 15.86%.',
            points: 3
          },
          {
            questionText: 'In iodometric titrations (e.g. determination of Cu²⁺ or oxidizing agents), starch indicator is added only near the endpoint when the solution turns pale straw-yellow, rather than at the beginning. Why?',
            options: [
              'Starch decomposes chemically in high concentrations of acetic acid',
              'High concentrations of iodine bind irreversibly to starch helical amylose, preventing dissociation and causing sluggish endpoints',
              'Iodine will evaporate immediately if mixed with starch in strong light',
              'Starch acts as an oxidizing agent and reduces thiosulfate premature to equivalence'
            ],
            correctOptionIndex: 1,
            explanation: 'If starch is added when iodine concentration is high, iodine forms an extremely stable, dark blue inclusion complex deep inside the amylose helices that dissociates very slowly, resulting in diffuse, delayed, and inaccurate endpoints.',
            points: 2
          },
          {
            questionText: 'What is the equivalent weight of potassium permanganate (KMnO4, Molar Mass = 158.04 g/mol) when used as an oxidant in strongly alkaline or neutral aqueous solution, where it is reduced to manganese dioxide (MnO2)?',
            options: [
              '31.61 g/equiv (n = 5)',
              '52.68 g/equiv (n = 3)',
              '158.04 g/equiv (n = 1)',
              '79.02 g/equiv (n = 2)'
            ],
            correctOptionIndex: 1,
            explanation: 'In neutral or alkaline solution, Mn changes from +7 in MnO4⁻ to +4 in MnO2, representing a 3-electron gain (n = 3). Equivalent weight = Molar Mass / n = 158.04 / 3 = 52.68 g/equiv (in acidic medium n = 5, giving 31.61 g/equiv).',
            points: 2
          }
        ],
        createdBy: teacherUser._id
      },
      {
        title: 'Chemical Kinetics, Differential Rate Laws & Arrhenius Activation (Hard)',
        description: 'Advanced quantitative evaluation assessing integrated second-order rate kinetics, two-point Arrhenius activation calculations, and optical scattering limits in colloidal precipitation.',
        experimentId: seededExperiments[4] ? seededExperiments[4]._id : seededExperiments[0]._id,
        category: 'Chemical Kinetics',
        difficulty: 'Hard',
        durationMinutes: 20,
        passingScorePercent: 70,
        questions: [
          {
            questionText: 'In the reaction Na2S2O3 + 2 HCl → 2 NaCl + SO2 + S↓ + H2O, why is the reaction rate experimentally observed to be approximately first order with respect to [S2O3²⁻] but virtually zero order with respect to [H⁺] at moderate to high acid concentrations?',
            options: [
              'H⁺ acts only as a heterogeneous spectator ion',
              'Rapid initial protonation forms HS2O3⁻ in pre-equilibrium, and subsequent decomposition/condensation of sulfur species is rate-determining',
              'Hydrochloric acid precipitates out before reacting with thiosulfate',
              'Colloidal sulfur consumes acid as it forms'
            ],
            correctOptionIndex: 1,
            explanation: 'The acid protonates thiosulfate in a very rapid reversible pre-equilibrium step (S2O3²⁻ + H⁺ ⇌ HS2O3⁻). The slow, rate-determining step involves the cleavage and condensation of sulfur atoms (HS2O3⁻ + S2O3²⁻ → intermediate → S8↓), making the rate dependent predominantly on [S2O3²⁻] once sufficient [H⁺] maintains the equilibrium.',
            points: 2
          },
          {
            questionText: 'A reaction has a rate constant of 2.50 * 10⁻³ s⁻¹ at 298 K and 1.00 * 10⁻² s⁻¹ at 318 K. What is the activation energy (Ea) for this reaction in kJ/mol? (R = 8.314 J/(mol·K))',
            options: [
              '24.6 kJ/mol',
              '54.7 kJ/mol',
              '82.3 kJ/mol',
              '109.4 kJ/mol'
            ],
            correctOptionIndex: 1,
            explanation: 'Using the two-point Arrhenius equation: ln(k2/k1) = -(Ea/R) * (1/T2 - 1/T1). ln(1.00*10⁻² / 2.50*10⁻³) = ln(4) = 1.3863. (1/T2 - 1/T1) = (1/318 - 1/298) = -0.00021105 K⁻¹. Ea = - (1.3863 * 8.314) / (-0.00021105) = 11.5257 / 0.00021105 = 54,611 J/mol ≈ 54.7 kJ/mol.',
            points: 3
          },
          {
            questionText: 'In an initial rates experiment for 2 A + B → C, doubling [A] while keeping [B] constant increases the rate by a factor of 4. Doubling [B] while keeping [A] constant increases the rate by a factor of 1.414 (√2). What is the overall reaction order?',
            options: [
              '2.0',
              '2.5',
              '3.0',
              '1.5'
            ],
            correctOptionIndex: 1,
            explanation: 'Rate ∝ [A]^m [B]^n. 2^m = 4 => m = 2. 2^n = 1.414 = 2^(1/2) => n = 0.5. Overall order = m + n = 2 + 0.5 = 2.5.',
            points: 2
          },
          {
            questionText: 'When applying the optical turbidity method (disappearing cross) to monitor the sulfur precipitation rate, what physical optics phenomenon introduces significant non-linearity as sulfur aggregates?',
            options: [
              'Rayleigh scattering transitions to Mie scattering as particle diameter grows comparable to visible light wavelengths',
              'Sulfur dissolves into NaCl solution at elevated temperatures',
              'Photons excite nuclear spin transitions in sulfur atoms',
              'Light undergoes total internal reflection inside the beaker walls'
            ],
            correctOptionIndex: 0,
            explanation: 'Rayleigh scattering intensity depends on d⁶ and λ⁻⁴ for particles much smaller than the wavelength of light. As colloidal sulfur particles aggregate and approach the wavelength of light (λ ~ 400-700 nm), scattering behavior transitions to Mie scattering, where turbidity is no longer strictly proportional to particle count.',
            points: 2
          },
          {
            questionText: 'For a second-order reaction 2 A → Products with rate constant k = 0.150 M⁻¹·s⁻¹ and initial concentration [A]0 = 0.800 M, how long will it take for 75% of reactant A to be consumed?',
            options: [
              '12.5 s',
              '25.0 s',
              '33.3 s',
              '50.0 s'
            ],
            correctOptionIndex: 1,
            explanation: 'For 2nd order: 1/[A]t - 1/[A]0 = k·t. If 75% is consumed, [A]t = 0.25 * 0.800 M = 0.200 M. 1/0.200 - 1/0.800 = 5.0 - 1.25 = 3.75 M⁻¹. t = 3.75 / 0.150 = 25.0 seconds.',
            points: 3
          }
        ],
        createdBy: teacherUser._id
      },
      {
        title: 'Polyprotic Equilibria, Buffer Capacity & Debye-Hückel Ionic Effects (Hard)',
        description: 'Rigorous analytical treatment of multi-stage phosphoric equilibria, Henderson-Hasselbalch boundary failures, and salt hydrolysis thermodynamics.',
        experimentId: seededExperiments[1] ? seededExperiments[1]._id : seededExperiments[0]._id,
        category: 'Acid-Base Chemistry',
        difficulty: 'Hard',
        durationMinutes: 20,
        passingScorePercent: 70,
        questions: [
          {
            questionText: 'A student prepares a phosphate buffer containing 0.15 M NaH2PO4 and 0.10 M Na2HPO4. Given phosphoric acid pKa values: pKa1 = 2.15, pKa2 = 7.20, and pKa3 = 12.35, what is the exact pH of this buffer solution, and at what pH does this system exhibit maximum buffer capacity (βmax)?',
            options: [
              'pH = 7.02, with βmax at pH = 7.20',
              'pH = 7.38, with βmax at pH = 7.20',
              'pH = 2.15, with βmax at pH = 2.15',
              'pH = 6.95, with βmax at pH = 12.35'
            ],
            correctOptionIndex: 0,
            explanation: 'The equilibrium involved is H2PO4⁻ ⇌ H⁺ + HPO4²⁻ with pKa2 = 7.20. pH = pKa2 + log([HPO4²⁻]/[H2PO4⁻]) = 7.20 + log(0.10 / 0.15) = 7.20 + log(0.667) = 7.20 - 0.176 = 7.024 ≈ 7.02. Maximum buffer capacity (βmax) always occurs where [conjugate base] = [conjugate acid], i.e., pH = pKa = 7.20.',
            points: 2
          },
          {
            questionText: 'Why does the simplified Henderson-Hasselbalch equation fail to accurately calculate the pH of very dilute buffer solutions (Total buffer concentration C < 10⁻⁴ M) or buffers with pKa < 2.5?',
            options: [
              'The temperature of dilute solutions drops to absolute zero',
              'It assumes that autoionization of water is negligible and that nominal acid/base concentrations equal equilibrium concentrations without ionization corrections',
              'Glass pH electrodes cannot register voltages below 1 millivolt',
              'Activity coefficients in dilute solutions approach infinity'
            ],
            correctOptionIndex: 1,
            explanation: 'The Henderson-Hasselbalch equation assumes [HA]eq ≈ [HA]0 and [A⁻]eq ≈ [A⁻]0. When the acid is relatively strong (pKa < 2.5) or extremely dilute, the degree of HA dissociation is significant relative to nominal concentration, and water autoionization [H+]w cannot be ignored.',
            points: 2
          },
          {
            questionText: 'What is the pH of a 0.050 M solution of ammonium acetate (CH3COONH4) at 25°C, given Ka(CH3COOH) = 1.75 * 10⁻⁵ and Kb(NH3) = 1.75 * 10⁻⁵?',
            options: [
              'pH = 5.25',
              'pH = 7.00',
              'pH = 8.75',
              'pH = 9.25'
            ],
            correctOptionIndex: 1,
            explanation: 'For a salt of a weak acid and weak base, [H⁺] = √(Kw · Ka / Kb) and pH = 1/2(pKw + pKa - pKb). Since Ka = Kb = 1.75 * 10⁻⁵, pKa = pKb = 4.76. Therefore, pH = 1/2(14.00 + 4.76 - 4.76) = 7.00, remarkably independent of salt concentration.',
            points: 2
          },
          {
            questionText: 'During the titration of a 25.0 mL sample of 0.10 M diprotic acid H2A (Ka1 = 1.0 * 10⁻⁴, Ka2 = 1.0 * 10⁻⁸) with 0.10 M NaOH, what is the pH at the first equivalence point?',
            options: [
              'pH = 4.00',
              'pH = 6.00',
              'pH = 8.00',
              'pH = 10.00'
            ],
            correctOptionIndex: 1,
            explanation: 'At the first equivalence point, all H2A has been converted to the amphiprotic intermediate HA⁻. The hydronium concentration is given by [H⁺] = √(Ka1 · Ka2) = √(1.0*10⁻⁴ * 1.0*10⁻⁸) = √(1.0*10⁻¹²) = 1.0 * 10⁻⁶ M. Hence, pH = -log(1.0 * 10⁻⁶) = 6.00.',
            points: 3
          },
          {
            questionText: 'How does increasing the ionic strength (I) of an aqueous solution by adding an inert electrolyte like 0.1 M NaCl affect the apparent pH reading of an acetic acid buffer as measured by a calibrated glass pH electrode?',
            options: [
              'It has zero effect because NaCl is neutral',
              'It decreases the activity coefficients (γ < 1) of ions, increasing effective Ka and causing a slight drop in measured activity-based pH',
              'It oxidizes the buffer into perchloric acid',
              'It completely neutralizes the acetic acid'
            ],
            correctOptionIndex: 1,
            explanation: 'According to the Debye-Hückel limiting law, higher ionic strength stabilizes ions in an ionic atmosphere, lowering mean activity coefficients (γ < 1). Since Ka = (aH+ · aA-) / aHA = ([H+]γH+ · [A-]γA-) / [HA]γHA, the thermodynamic equilibrium shifts to ionize more acid to maintain constant Ka, slightly lowering the measured pH.',
            points: 2
          }
        ],
        createdBy: teacherUser._id
      },
      {
        title: 'Systematic Qualitative Inorganic Analysis & Complexation Chemistry (Advanced / Olympiad)',
        description: 'Challenging test of selective sulfide precipitation Ksp thermodynamics, amphoteric coordination complexes, and brown-ring electron transfer mechanisms.',
        experimentId: seededExperiments[3] ? seededExperiments[3]._id : seededExperiments[0]._id,
        category: 'Analytical Chemistry',
        difficulty: 'Advanced',
        durationMinutes: 25,
        passingScorePercent: 70,
        questions: [
          {
            questionText: 'In qualitative cation group separation, Group II cations (e.g. Cu²⁺, Pb²⁺, Bi³⁺) are precipitated with H2S in dilute acidic medium (0.2-0.3 M HCl), whereas Group IIIB cations (e.g. Zn²⁺, Ni²⁺, Co²⁺, Mn²⁺) are precipitated with H2S only in ammoniacal alkaline medium (NH4Cl + NH4OH). What fundamental chemical principle governs this selective separation?',
            options: [
              'Group II cations form unstable coordination complexes with ammonia',
              'Group II sulfides have extremely low solubility products (Ksp ~ 10⁻³⁰ to 10⁻⁵⁰) and precipitate at low [S²⁻] suppressed by common-ion effect of H⁺; Group IIIB sulfides have higher Ksp (~ 10⁻¹⁵ to 10⁻²⁴) and require high [S²⁻] generated in alkaline medium',
              'HCl dissolves Group IIIB cations into volatile chlorides',
              'Ammonia oxidizes Group II cations into soluble higher oxidation states'
            ],
            correctOptionIndex: 1,
            explanation: 'H2S is a weak diprotic acid: H2S ⇌ 2 H⁺ + S²⁻. In 0.3 M HCl, the high [H⁺] drastically suppresses [S²⁻] via the common ion effect to ~10⁻²¹ M. This low [S²⁻] is sufficient only to exceed the tiny Ksp of Group II sulfides (e.g. CuS Ksp = 6*10⁻³⁶), while keeping Group IIIB cations in solution (ZnS Ksp = 2*10⁻²⁴). In NH4OH/NH4Cl, OH⁻ removes H⁺, raising [S²⁻] to precipitate Group IIIB.',
            points: 3
          },
          {
            questionText: 'In the confirmatory "Brown Ring Test" for nitrate (NO3⁻) ions using freshly prepared FeSO4 and concentrated H2SO4, what is the chemical formula and oxidation state of the iron center in the brown coordination complex formed at the liquid-liquid interface?',
            options: [
              '[Fe(H2O)6]³⁺ with Fe(III)',
              '[Fe(H2O)5(NO)]²⁺ with Fe(I) and NO⁺ (nitrosonium ligand)',
              'Fe4[Fe(CN)6]3 with Fe(II)/Fe(III)',
              '[Fe(NO2)6]⁴⁻ with Fe(II)'
            ],
            correctOptionIndex: 1,
            explanation: 'Nitrate is reduced by Fe²⁺ in conc. H2SO4 to nitric oxide (NO). NO coordinates to excess aqueous iron(II) to form pentaaquanitrosyliron(II), formulated magnetically as [Fe(H2O)5(NO)]²⁺ where electron transfer gives an Fe(I) (d⁷, S = 3/2) center coordinated to a linear NO⁺ (nitrosonium) ligand.',
            points: 3
          },
          {
            questionText: 'When dilute NaOH is added dropwise to a solution containing Al³⁺ and Fe³⁺, both form gelatinous precipitates. However, upon adding excess NaOH, one precipitate redissolves completely while the other remains insoluble. Which precipitate dissolves and what soluble complex is formed?',
            options: [
              'Fe(OH)3 dissolves to form [Fe(OH)6]³⁻',
              'Al(OH)3 dissolves to form sodium tetrahydroxidoaluminate [Al(OH)4]⁻ (amphoteric behavior)',
              'Both precipitates redissolve completely into soluble peroxo complexes',
              'Neither precipitate dissolves in excess NaOH'
            ],
            correctOptionIndex: 1,
            explanation: 'Al(OH)3 is amphoteric; it reacts with excess hydroxide to form the soluble tetrahydroxidoaluminate complex ion: Al(OH)3(s) + OH⁻(aq) ⇌ [Al(OH)4]⁻(aq). Fe(OH)3 is strictly basic and does not dissolve in excess caustic soda.',
            points: 2
          },
          {
            questionText: 'A salt solution gives a white precipitate with BaCl2 that is insoluble in concentrated HCl and concentrated HNO3. When treated with dilute lead acetate solution, it forms a white precipitate soluble in hot ammonium acetate. Which anion is present?',
            options: [
              'Carbonate (CO3²⁻)',
              'Sulfite (SO3²⁻)',
              'Sulfate (SO4²⁻)',
              'Oxalate (C2O4²⁻)'
            ],
            correctOptionIndex: 2,
            explanation: 'BaSO4 is insoluble in mineral acids (distinguishing SO4²⁻ from SO3²⁻ and CO3²⁻, whose barium salts dissolve in acid with gas evolution). PbSO4 precipitates as white solid and dissolves in ammonium acetate due to formation of the soluble un-ionized complex lead tetraacetate / ammonium triacetatoplumbate(II).',
            points: 2
          },
          {
            questionText: 'In the flame emission test, why does potassium produce a delicate lilac/violet flame that is easily obscured by traces of sodium, and what optical filter must be used to view the potassium flame accurately?',
            options: [
              'Red cellophane glass',
              'Cobalt blue glass (which absorbs the intense 589 nm yellow D-lines of sodium while transmitting potassium\'s 766 nm and 404 nm emission lines)',
              'Green polarized prism',
              'UV transmission quartz plate'
            ],
            correctOptionIndex: 1,
            explanation: 'Sodium is an ubiquitous contaminant whose sodium D-line emission at 589 nm is so intense that even ppm amounts drown out the lilac flame of potassium (emission at 766 nm and 404 nm). Cobalt glass contains cobalt(II) ions that absorb strongly in the 550-620 nm yellow-orange band, allowing potassium\'s violet/red emission to be clearly seen.',
            points: 2
          }
        ],
        createdBy: teacherUser._id
      },
      {
        title: 'Beer-Lambert Law, UV-Vis Spectrophotometry & Solution Optics (Hard)',
        description: 'Instrumental analysis assessment covering optimal absorbance limits (Ringbom curve), polychromatic stray-light saturation, and chromophore dimerization equilibria.',
        experimentId: seededExperiments[1] ? seededExperiments[1]._id : seededExperiments[0]._id,
        category: 'Analytical Chemistry',
        difficulty: 'Hard',
        durationMinutes: 18,
        passingScorePercent: 70,
        questions: [
          {
            questionText: 'According to the Beer-Lambert Law, Absorbance A = ε·b·c. In spectrophotometric measurements, what is the optimal transmittance (T) or absorbance (A) range where instrumental photometric measurement error (Δc/c) is minimized?',
            options: [
              'Absorbance between 0.001 and 0.05 (High Transmittance ~90-99%)',
              'Absorbance between 0.2 and 0.8 (Transmittance ~15% to 65%, optimum at T ≈ 36.8%, A ≈ 0.434)',
              'Absorbance above 2.5 (Transmittance < 0.3%)',
              'Absorbance does not affect concentration error'
            ],
            correctOptionIndex: 1,
            explanation: 'By differentiating the logarithmic relationship A = -log10(T) and applying Twyman-Lothian / Ringbom error analysis, the relative concentration error (Δc/c) reaches a mathematical minimum when T = 1/e ≈ 36.8% (corresponding to A = 0.434). The working range with minimal error is between A = 0.2 and 0.8.',
            points: 2
          },
          {
            questionText: 'A student measures an aqueous potassium dichromate (K2Cr2O7) solution at 350 nm and observes significant negative deviation from Beer\'s Law (absorbance is lower than expected at high dilutions). What chemical equilibrium causes this apparent deviation?',
            options: [
              'Photochemical reduction of Cr(VI) to Cr(III) by ambient room light',
              'Concentration-dependent equilibrium between orange dichromate and yellow chromate: Cr2O7²⁻ + H2O ⇌ 2 HCrO4⁻ ⇌ 2 CrO4²⁻ + 2 H⁺, where species possess different molar absorptivities (ε)',
              'Dichromate complexes with cuvette quartz glass',
              'Atmospheric N2 dissolves and quenches fluorescence'
            ],
            correctOptionIndex: 1,
            explanation: 'Beer\'s law assumes the absorbing analyte maintains a constant chemical identity across concentrations. Dichromate undergoes concentration-dependent hydrolysis into hydrogen chromate and chromate ions, each with distinct absorption spectra. At higher dilution, the equilibrium shifts to CrO4²⁻, altering total absorbance unless buffered with acid.',
            points: 2
          },
          {
            questionText: 'If a spectrophotometer detector receives 0.5% stray light (Is / I0 = 0.005) from internal scattering that is not absorbed by the sample, what is the maximum apparent absorbance (A_apparent) the instrument can ever register, even for an infinitely concentrated or opaque sample?',
            options: [
              'A = 1.00',
              'A = 2.30',
              'A = 5.00',
              'A = ∞'
            ],
            correctOptionIndex: 1,
            explanation: 'Apparent absorbance with stray light is A_app = -log10((I + Is)/(I0 + Is)). For an opaque sample where transmitted light I = 0, A_max = -log10(Is / (I0 + Is)) ≈ -log10(0.005 / 1.005) ≈ -log10(0.004975) ≈ 2.30. The absorbance plateau prevents accurate measurement of high concentrations.',
            points: 3
          },
          {
            questionText: 'An isosbestic point in a set of absorption spectra recorded at different pH values during an acid-base indicator titration indicates that:',
            options: [
              'The temperature of the spectrophotometer cuvette was changing',
              'Exactly two interconverting chromophoric species (e.g. HIn and In⁻) exist in equilibrium without secondary side-reactions or degradation products',
              'The indicator has decomposed completely',
              'Light scattering has overwhelmed absorbance'
            ],
            correctOptionIndex: 1,
            explanation: 'An isosbestic point is a specific wavelength where the molar absorptivities of two species in chemical equilibrium are identical (ε_HIn = ε_In-). A sharp, clean isosbestic point proves that only two absorbing species are interconverting without intermediate byproducts.',
            points: 2
          }
        ],
        createdBy: teacherUser._id
      },
      {
        title: 'Solid State Crystallography, Hydration & Lattice Enthalpy (Hard)',
        description: 'Physical chemistry assessment covering crystal field d-d transitions in hydrated cupric complexes, supersaturation cooling curves, and seed crystal nucleation barriers.',
        experimentId: seededExperiments[2] ? seededExperiments[2]._id : seededExperiments[0]._id,
        category: 'Physical Chemistry',
        difficulty: 'Hard',
        durationMinutes: 18,
        passingScorePercent: 70,
        questions: [
          {
            questionText: 'In the crystal structure of copper(II) sulfate pentahydrate [Cu(H2O)4]SO4·H2O, the five water molecules do not occupy equivalent structural environments. How are they specifically coordinated?',
            options: [
              'All 5 water molecules are directly coordinated to the Cu²⁺ cation in a trigonal bipyramidal geometry',
              'Four water molecules coordinate directly to the central Cu²⁺ ion in an elongated square-planar/octahedral arrangement, while the fifth water molecule is held purely by hydrogen bonds between coordinated water and sulfate oxygens',
              'All 5 water molecules reside as unbonded zeolitic water in crystal channels',
              'Two waters coordinate to copper and three coordinate to sulfur'
            ],
            correctOptionIndex: 1,
            explanation: 'X-ray crystallography reveals that four water molecules coordinate to the Cu²⁺ ion in a square-planar geometry (with distant axial sulfate oxygens due to Jahn-Teller distortion), while the fifth water molecule is non-coordinated, bridging coordinated water molecules and sulfate oxygens via a tetrahedral hydrogen-bonding network.',
            points: 2
          },
          {
            questionText: 'Why does anhydrous CuSO4 (white powder) turn bright blue upon adding liquid water, whereas anhydrous ZnSO4 remains colorless upon hydration?',
            options: [
              'Zinc has an open d-subshell that absorbs Infrared radiation',
              'Cu²⁺ is a d⁹ transition metal ion whose degenerate 3d orbitals split in the octahedral crystal field of coordinated water molecules, allowing d-d electronic transitions in the red spectrum (~800 nm), transmitting blue light; Zn²⁺ is d¹⁰ with completely filled d-orbitals where d-d transitions are forbidden',
              'Copper forms a colloidal blue suspension of metallic copper',
              'Water molecules split into hydrogen gas and copper oxide'
            ],
            correctOptionIndex: 1,
            explanation: 'Cu²⁺ has electron configuration [Ar] 3d⁹. Coordination with 6 ligands (4 H2O + 2 O-SO3) creates an octahedral crystal field that splits d-orbitals into t2g and eg. Light excitation promotes an electron into the half-filled eg orbital (d-d transition), absorbing red light (λ ~ 600-800 nm) and transmitting blue. Zn²⁺ is [Ar] 3d¹⁰ (fully filled); no d-d transitions are possible, so it is colorless.',
            points: 3
          },
          {
            questionText: 'A saturated solution of KNO3 at 60°C contains 110 g KNO3 per 100 g H2O. If 350 g of this solution is cooled to 20°C, where the solubility of KNO3 is 32 g per 100 g H2O, what theoretical mass of pure crystalline KNO3 will precipitate out?',
            options: [
              '78.0 g',
              '130.0 g',
              '156.0 g',
              '273.0 g'
            ],
            correctOptionIndex: 1,
            explanation: 'At 60°C, 210 g of saturated solution contains 110 g solute + 100 g water. Mass of water in 350 g solution = 350 * (100 / 210) = 166.67 g H2O. Initial mass of KNO3 = 350 - 166.67 = 183.33 g KNO3. At 20°C, 166.67 g of water can hold: 166.67 * (32 / 100) = 53.33 g KNO3 in solution. Precipitated mass = 183.33 g - 53.33 g = 130.0 g of KNO3 crystals.',
            points: 3
          },
          {
            questionText: 'During crystal growth of copper sulfate from supersaturated solution, why is the inclusion of a tiny crystal seed on a clean nylon filament vastly preferred over spontaneous homogeneous nucleation?',
            options: [
              'Seed crystals lower the ambient atmospheric pressure',
              'Homogeneous nucleation requires overcoming a large critical Gibbs free energy barrier (ΔG*) to form stable nucleus clusters, often leading to rapid formation of hundreds of microscopic, flawed aggregates rather than a single large monocrystal',
              'Spontaneous nucleation changes the hydration number from 5 to 1',
              'Seed crystals convert triclinic crystals into cubic diamond allotropes'
            ],
            correctOptionIndex: 1,
            explanation: 'Homogeneous nucleation requires high supersaturation to overcome surface free energy vs volume free energy (the critical radius r* barrier). This high supersaturation leads to sudden shower-nucleation producing a cloud of tiny crystals. Adding a seed crystal provides an existing template surface with zero nucleation barrier (ΔG* = 0), allowing controlled layer-by-layer epitaxial growth.',
            points: 2
          }
        ],
        createdBy: teacherUser._id
      },
      {
        title: 'Flame Emission Spectroscopy & Metal Cation Detection Quiz',
        description: 'Test your understanding of atomic electronic transitions, characteristic flame wavelengths, and contaminant masking filters.',
        experimentId: seededExperiments[10] ? seededExperiments[10]._id : seededExperiments[0]._id,
        category: 'Inorganic Chemistry',
        difficulty: 'Beginner',
        durationMinutes: 12,
        passingScorePercent: 65,
        questions: [
          {
            questionText: 'What fundamental quantum physical process is responsible for the characteristic colored light emitted in flame tests?',
            options: [
              'Nuclear fission of radioactive alkali nuclei',
              'Thermal excitation of ground-state valence electrons to higher energy orbitals followed by emission of photons as they de-excite to lower levels (ΔE = hc/λ)',
              'Chemical combustion of nitrogen gas in the ambient air',
              'Reflection of incandescent yellow light from wire surface'
            ],
            correctOptionIndex: 1,
            explanation: 'Thermal energy excites electrons to higher discrete quantum states. When they fall back to ground or lower energy states, they emit electromagnetic radiation of discrete energies matching ΔE = hc/λ, producing spectral emission lines.',
            points: 1
          },
          {
            questionText: 'Why is a clean platinum or nichrome wire loop repeatedly dipped in concentrated hydrochloric acid (HCl) before performing flame tests?',
            options: [
              'HCl oxidizes the metal into an insoluble glass',
              'HCl reacts with metal impurities to form volatile metal chlorides that vaporize clean in the flame without leaving lingering residue',
              'HCl prevents the wire from melting',
              'HCl changes the gas composition of the burner'
            ],
            correctOptionIndex: 1,
            explanation: 'Metal chlorides have lower boiling points and higher vapor pressures than sulfates or oxides. Dipping in conc. HCl converts impurities into volatile chlorides that quickly burn off, cleaning the wire.',
            points: 1
          },
          {
            questionText: 'Which metal cation produces a persistent, intense golden-yellow flame at approximately 589 nm that can easily mask the flame colors of other cations?',
            options: ['Potassium (K⁺)', 'Copper (Cu²⁺)', 'Sodium (Na⁺)', 'Barium (Ba²⁺)'],
            correctOptionIndex: 2,
            explanation: 'Sodium atoms exhibit doublet D-line emission at 589.0 nm and 589.6 nm. The high oscillator strength makes even microscopic traces of sodium burn intensely golden-yellow.',
            points: 1
          },
          {
            questionText: 'What flame color is characteristic of Copper(II) salts in a non-luminous Bunsen burner flame?',
            options: ['Brick red', 'Intense golden yellow', 'Brilliant azure / blue-green', 'Crimson red'],
            correctOptionIndex: 2,
            explanation: 'Excited copper species (CuCl and atomic Cu) emit prominently in the blue and green regions (510–550 nm), producing a distinctive bright blue-green flame.',
            points: 1
          }
        ],
        createdBy: teacherUser._id
      },
      {
        title: 'Aspirin Synthesis & Organic Esterification Mastery Quiz',
        description: 'Assess mechanisms of nucleophilic acyl substitution, phosphoric acid catalysis, and purity analysis using iron(III) chloride.',
        experimentId: seededExperiments[11] ? seededExperiments[11]._id : seededExperiments[0]._id,
        category: 'Organic Chemistry',
        difficulty: 'Intermediate',
        durationMinutes: 15,
        passingScorePercent: 70,
        questions: [
          {
            questionText: 'In the synthesis of aspirin, why is acetic anhydride preferred over glacial acetic acid as the acylating reagent?',
            options: [
              'Acetic acid produces a violent explosion with salicylic acid',
              'Acetic anhydride is much more reactive toward nucleophilic acyl substitution and produces acetic acid rather than water as a byproduct, driving the reaction to completion',
              'Acetic acid cannot dissolve in water',
              'Acetic anhydride acts as an analgesic directly'
            ],
            correctOptionIndex: 1,
            explanation: 'Acid anhydrides are significantly stronger electrophiles than carboxylic acids. Furthermore, the reaction with acetic anhydride produces acetic acid rather than water as a byproduct, avoiding reversible hydrolysis of the ester.',
            points: 2
          },
          {
            questionText: 'What is the role of 85% phosphoric acid (H3PO4) or concentrated sulfuric acid (H2SO4) in the aspirin synthesis reaction?',
            options: [
              'It acts as a reducing agent',
              'It protonates the carbonyl oxygen of acetic anhydride, increasing its electrophilicity for attack by the phenolic -OH group of salicylic acid',
              'It neutralizes the acetylsalicylic acid product',
              'It acts as an indicator'
            ],
            correctOptionIndex: 1,
            explanation: 'Acid catalysts protonate the carbonyl oxygen of acetic anhydride, making the carbonyl carbon much more electrophilic and susceptible to nucleophilic attack by the weakly nucleophilic phenolic hydroxyl group.',
            points: 1
          },
          {
            questionText: 'A student tests their synthesized aspirin product with 1% iron(III) chloride (FeCl3) solution. The solution turns a deep violet-purple. What does this observation indicate?',
            options: [
              'The aspirin is 100% chemically pure',
              'The product is contaminated with unreacted salicylic acid containing an unesterified phenolic -OH group',
              'The aspirin has decomposed into metallic iron',
              'The reaction mixture was too alkaline'
            ],
            correctOptionIndex: 1,
            explanation: 'Phenols form intensely colored violet-purple coordination complexes with Fe³⁺. Pure aspirin has its phenolic -OH esterified and gives no color; deep purple proves residual salicylic acid impurity.',
            points: 2
          }
        ],
        createdBy: teacherUser._id
      },
      {
        title: 'Complexometric EDTA Titration & Water Hardness Analysis Quiz',
        description: 'Comprehensive evaluation of polydentate chelation equilibria, stability constants, pH 10 buffer necessity, and Eriochrome Black T transition dynamics.',
        experimentId: seededExperiments[13] ? seededExperiments[13]._id : seededExperiments[0]._id,
        category: 'Analytical Chemistry',
        difficulty: 'Intermediate',
        durationMinutes: 15,
        passingScorePercent: 65,
        questions: [
          {
            questionText: 'Why must the complexometric titration of water hardness with EDTA be strictly maintained at pH 10 using an NH3/NH4Cl buffer?',
            options: [
              'At pH < 10, EDTA is excessively protonated (reducing [Y⁴⁻]), while at pH > 10, Mg²⁺ precipitates as Mg(OH)2',
              'At pH 10, water boils spontaneously',
              'EDTA degrades into cyanide below pH 10',
              'Eriochrome Black T decomposes at pH 10'
            ],
            correctOptionIndex: 0,
            explanation: 'At lower pH, EDTA exists as protonated species like HY³⁻ and H2Y²⁻, lowering effective stability constants. At higher pH (>11), magnesium precipitates out as Mg(OH)2, preventing complete titration.',
            points: 2
          },
          {
            questionText: 'What is the color change observed at the equivalence point when titrating total hardness using Eriochrome Black T (EBT) indicator?',
            options: [
              'Colorless to deep pink',
              'Wine-red (metal-indicator complex) to pure steel sky-blue (free indicator)',
              'Yellow to dark violet',
              'Blue to bright red'
            ],
            correctOptionIndex: 1,
            explanation: 'EBT binds Mg²⁺ to form a wine-red complex [Mg-EBT]⁻. EDTA has a higher formation constant and strips the metal ion away; once all metal is chelated by EDTA, free deprotonated EBT [HIn²⁻] is liberated, which is sky blue at pH 10.',
            points: 1
          },
          {
            questionText: 'If 50.0 mL of a tap water sample requires 15.00 mL of 0.0100 M EDTA solution to reach the steel-blue endpoint, what is the total water hardness in ppm of CaCO3 equivalent?',
            options: ['150 ppm', '300 ppm', '600 ppm', '75 ppm'],
            correctOptionIndex: 1,
            explanation: 'Moles EDTA = 0.0150 L * 0.0100 M = 1.50 x 10^-4 mol = moles CaCO3. Mass CaCO3 = 1.50 x 10^-4 mol * 100.09 g/mol = 0.01501 g = 15.01 mg. Hardness = 15.01 mg / 0.050 L = 300.2 mg/L ≈ 300 ppm CaCO3.',
            points: 2
          }
        ],
        createdBy: teacherUser._id
      },
      {
        title: 'Thermochemistry, Calorimetry & Heat of Neutralization Quiz',
        description: 'Test your grasp of exothermic aqueous neutralization thermodynamics, calorimeter heat capacity corrections, and enthalpy calculation stoichiometry.',
        experimentId: seededExperiments[14] ? seededExperiments[14]._id : seededExperiments[0]._id,
        category: 'Physical Chemistry',
        difficulty: 'Intermediate',
        durationMinutes: 12,
        passingScorePercent: 65,
        questions: [
          {
            questionText: 'What is the theoretical molar enthalpy of neutralization (ΔH_neut) when any dilute strong monoprotic acid reacts with any strong monobasic alkali at 25°C?',
            options: ['-12.5 kJ/mol', '-57.3 kJ/mol', '-110.2 kJ/mol', '+57.3 kJ/mol'],
            correctOptionIndex: 1,
            explanation: 'Because both strong acids and strong bases are completely ionized in dilute aqueous solution, spectator ions cancel out, leaving the identical net reaction: H⁺(aq) + OH⁻(aq) → H2O(l), which releases -57.3 kJ per mole of water formed.',
            points: 1
          },
          {
            questionText: 'Why is the heat of neutralization between a weak acid (e.g., acetic acid) and a strong base (NaOH) numerically less exothermic (e.g. -55.2 kJ/mol) than that between HCl and NaOH?',
            options: [
              'Weak acids do not react with strong bases',
              'A portion of the released neutralization energy is consumed endothermically to break O-H bonds and fully ionize the undissociated weak acid molecules',
              'Acetic acid freezes during neutralization',
              'The calorimeter absorbs more heat from organic acids'
            ],
            correctOptionIndex: 1,
            explanation: 'Weak acids exist predominantly as un-ionized molecules. Energy is required to complete their dissociation (enthalpy of ionization ΔH_ion > 0), reducing the overall net exothermic heat output.',
            points: 2
          },
          {
            questionText: 'In a coffee-cup calorimeter, 50.0 mL of 1.0 M HCl is mixed with 50.0 mL of 1.0 M NaOH. The temperature rises by 6.5°C. Assuming solution density is 1.0 g/mL and specific heat is 4.184 J/g°C, how much heat (q) is generated?',
            options: ['1.36 kJ', '2.72 kJ', '5.44 kJ', '0.68 kJ'],
            correctOptionIndex: 1,
            explanation: 'Total mass m = 50.0 g + 50.0 g = 100.0 g. q = m * c * ΔT = 100.0 g * 4.184 J/g°C * 6.5°C = 2719.6 J ≈ 2.72 kJ.',
            points: 2
          }
        ],
        createdBy: teacherUser._id
      }
    ];

    await Quiz.insertMany(quizzesData);
    console.log(`[Seed] Seeded ${quizzesData.length} quizzes.`);

    // 6. Seed Learning Resources (100% Available YouTube Guides, Diagrams, Notes)
    const learningResourcesData = [
      {
        title: 'Assessing Risks in the Chemistry Laboratory (ACS Safety Guide)',
        resourceType: 'video',
        category: 'Safety & Regulations',
        description: 'Official American Chemical Society safety training guide for students and teachers: RAMP principles (Recognize hazards, Assess risks, Minimize risks, Prepare for emergencies), chemical splash goggles, lab coats, and proper chemical waste segregation.',
        fileUrl: 'https://www.youtube.com/embed/PhwyPQ0_5K0',
        thumbnailUrl: 'https://img.youtube.com/vi/PhwyPQ0_5K0/hqdefault.jpg',
        relatedExperiment: 'Acid-Base Titration (HCl vs NaOH with Phenolphthalein)',
        tags: ['lab safety', 'ACS', 'student guide', 'teacher guide', 'PPE', 'hazards', 'youtube'],
        uploadedBy: teacherUser._id,
        viewsCount: 340
      },
      {
        title: 'How To Do Titrations: Apparatus, Pipettes & Endpoints Guide',
        resourceType: 'video',
        category: 'Analytical Techniques',
        description: 'Step-by-step practical guide demonstrating how students and teachers set up volumetric titrations: filling burettes with funnels, reading meniscuses at eye level, using pipette pumps, swirling conical flasks, and stopping at the permanent indicator color transition.',
        fileUrl: 'https://www.youtube.com/embed/-1nJv0k8zQU',
        thumbnailUrl: 'https://img.youtube.com/vi/-1nJv0k8zQU/hqdefault.jpg',
        relatedExperiment: 'Acid-Base Titration (HCl vs NaOH with Phenolphthalein)',
        tags: ['titration', 'burette', 'volumetric pipette', 'acid-base', 'practical guide', 'youtube'],
        uploadedBy: teacherUser._id,
        viewsCount: 485
      },
      {
        title: 'Acid-Base Titration Explained in 3D Practical Demonstration',
        resourceType: 'video',
        category: 'Analytical Techniques',
        description: 'Visual laboratory walkthrough showing the exact neutralization reaction mechanism, dropwise titrant addition, eliminating burette tip air bubbles, and detecting the faint pink phenolphthalein endpoint without overshooting.',
        fileUrl: 'https://www.youtube.com/embed/UIhfvAbt9sg',
        thumbnailUrl: 'https://img.youtube.com/vi/UIhfvAbt9sg/hqdefault.jpg',
        relatedExperiment: 'Acid-Base Titration (HCl vs NaOH with Phenolphthalein)',
        tags: ['titration', 'phenolphthalein', 'neutralization', 'stoichiometry', 'youtube'],
        uploadedBy: teacherUser._id,
        viewsCount: 310
      },
      {
        title: 'Preparing a Standard Solution: Royal Society of Chemistry Guide',
        resourceType: 'video',
        category: 'Analytical Techniques',
        description: 'Official RSC practical skills guide for students and teachers: weighing primary standard solute by difference on an analytical balance, quantitative beaker rinsing, transferring through a funnel, filling to the calibration mark, and inverting to ensure complete homogeneity.',
        fileUrl: 'https://www.youtube.com/embed/iPYyRNjXkgY',
        thumbnailUrl: 'https://img.youtube.com/vi/iPYyRNjXkgY/hqdefault.jpg',
        relatedExperiment: 'Preparation of 250 mL of 0.100 M Standard Sodium Carbonate Solution',
        tags: ['standard solution', 'RSC', 'volumetric flask', 'molarity', 'analytical chemistry', 'youtube'],
        uploadedBy: teacherUser._id,
        viewsCount: 520
      },
      {
        title: 'Reaction Rate of Sodium Thiosulfate and HCl (Disappearing Cross)',
        resourceType: 'video',
        category: 'Chemical Kinetics',
        description: 'Flinn Scientific experimental guide: measuring reaction kinetics by observing colloidal sulfur precipitation over a printed cross. Covers concentration changes, temperature control, stopwatch timing, and rate curve generation for student lab reports.',
        fileUrl: 'https://www.youtube.com/embed/r4IZDPpN-bk',
        thumbnailUrl: 'https://img.youtube.com/vi/r4IZDPpN-bk/hqdefault.jpg',
        relatedExperiment: 'Chemical Kinetics: Reaction Rate of Sodium Thiosulfate and HCl',
        tags: ['kinetics', 'Flinn', 'disappearing cross', 'thiosulfate', 'rate of reaction', 'youtube'],
        uploadedBy: teacherUser._id,
        viewsCount: 410
      },
      {
        title: 'Rates of Reaction & Collision Theory: Laboratory Guide',
        resourceType: 'video',
        category: 'Chemical Kinetics',
        description: 'Comprehensive student tutorial explaining how temperature, concentration, surface area, and catalysts affect collision frequency and activation energy ($E_a$), complete with graphical analysis of laboratory reaction rates.',
        fileUrl: 'https://www.youtube.com/embed/ExHV_cFWYSM',
        thumbnailUrl: 'https://img.youtube.com/vi/ExHV_cFWYSM/hqdefault.jpg',
        relatedExperiment: 'Chemical Kinetics: Reaction Rate of Sodium Thiosulfate and HCl',
        tags: ['kinetics', 'activation energy', 'collision theory', 'rate curves', 'youtube'],
        uploadedBy: teacherUser._id,
        viewsCount: 380
      },
      {
        title: 'Paper Chromatography: Laboratory Separation & Rf Calculations',
        resourceType: 'video',
        category: 'Separation & Purification',
        description: 'Step-by-step guide for teachers and students: preparing Whatman chromatography paper strips, applying concentrated capillary ink spots, suspending in mobile phase solvent without submerging the origin line, and calculating Retention Factor ($R_f$) values.',
        fileUrl: 'https://www.youtube.com/embed/TtAENPSThI4',
        thumbnailUrl: 'https://img.youtube.com/vi/TtAENPSThI4/hqdefault.jpg',
        relatedExperiment: 'Separation of Mixtures by Paper Chromatography',
        tags: ['chromatography', 'Rf value', 'separation', 'solvents', 'Science Buddies', 'youtube'],
        uploadedBy: teacherUser._id,
        viewsCount: 650
      },
      {
        title: 'Purification of Copper Sulphate by Crystallization (OLabs Practical)',
        resourceType: 'video',
        category: 'Physical Chemistry',
        description: 'Government of India OLabs curriculum laboratory guide: dissolving crude copper sulfate, gravity filtration of insoluble impurities, gentle evaporation to saturation point, and slow cooling to harvest pure blue triclinic crystals.',
        fileUrl: 'https://www.youtube.com/embed/SAU-gptAFe0',
        thumbnailUrl: 'https://img.youtube.com/vi/SAU-gptAFe0/hqdefault.jpg',
        relatedExperiment: 'Crystallization of Copper(II) Sulfate Pentahydrate',
        tags: ['crystallization', 'OLabs', 'copper sulfate', 'purification', 'crystals', 'youtube'],
        uploadedBy: teacherUser._id,
        viewsCount: 430
      },
      {
        title: 'Crystallization of Copper Sulphate: Step-by-Step Lab Protocol',
        resourceType: 'video',
        category: 'Physical Chemistry',
        description: 'Practical demonstration of preparing a saturated solution at 60-70°C, testing with a glass rod for crystal crust formation, cooling undisturbed, and drying crystal clusters with filter paper.',
        fileUrl: 'https://www.youtube.com/embed/WOrLTzfzlDE',
        thumbnailUrl: 'https://img.youtube.com/vi/WOrLTzfzlDE/hqdefault.jpg',
        relatedExperiment: 'Crystallization of Copper(II) Sulfate Pentahydrate',
        tags: ['crystallization', 'supersaturation', 'hydrate', 'physical chemistry', 'youtube'],
        uploadedBy: teacherUser._id,
        viewsCount: 290
      },
      {
        title: 'Flame Tests for Metal Cations: Identification Guide (Part 1)',
        resourceType: 'video',
        category: 'Analytical Chemistry',
        description: 'Teacher and student reference guide for flame emission spectroscopy: cleaning nichrome wire in concentrated HCl, introducing salts into the blue Bunsen flame, and identifying Lithium (red), Sodium (intense yellow), Potassium (lilac), and Copper (blue-green).',
        fileUrl: 'https://www.youtube.com/embed/H8awN19uVPA',
        thumbnailUrl: 'https://img.youtube.com/vi/H8awN19uVPA/hqdefault.jpg',
        relatedExperiment: 'Qualitative Salt Analysis (Systematic Anion & Cation Detection)',
        tags: ['flame test', 'emission spectra', 'metal ions', 'cations', 'FuseSchool', 'youtube'],
        uploadedBy: teacherUser._id,
        viewsCount: 540
      },
      {
        title: 'Cation Precipitation Tests with Sodium Hydroxide & Ammonia (Part 2)',
        resourceType: 'video',
        category: 'Analytical Chemistry',
        description: 'Systematic qualitative analysis guide for identifying transition metal and group cations: observing characteristic colored precipitates with dilute NaOH and checking solubility in excess reagent for Fe(II), Fe(III), Cu(II), Al(III), and Zn(II).',
        fileUrl: 'https://www.youtube.com/embed/4TgW0hGnqL0',
        thumbnailUrl: 'https://img.youtube.com/vi/4TgW0hGnqL0/hqdefault.jpg',
        relatedExperiment: 'Qualitative Salt Analysis (Systematic Anion & Cation Detection)',
        tags: ['qualitative analysis', 'precipitates', 'cations', 'sodium hydroxide', 'amphoteric', 'youtube'],
        uploadedBy: teacherUser._id,
        viewsCount: 460
      },
      {
        title: 'Safe Bunsen Burner Lighting & Flame Adjustment Guide',
        resourceType: 'video',
        category: 'Safety & Regulations',
        description: 'Essential apparatus guide for beginners and instructors: connecting gas hoses, checking the air collar, lighting with a safety flame (yellow, closed hole), and rotating collar to produce a roaring non-luminous blue heating flame.',
        fileUrl: 'https://www.youtube.com/embed/GpFtTpZGQu8',
        thumbnailUrl: 'https://img.youtube.com/vi/GpFtTpZGQu8/hqdefault.jpg',
        relatedExperiment: 'Acid-Base Titration (HCl vs NaOH with Phenolphthalein)',
        tags: ['bunsen burner', 'apparatus', 'heating flame', 'safety flame', 'lab skills', 'youtube'],
        uploadedBy: teacherUser._id,
        viewsCount: 320
      },
      {
        title: 'Calorimetry & Heat of Reaction: Experimental Principles',
        resourceType: 'video',
        category: 'Physical Chemistry',
        description: 'Educational guide covering how heat transfer is measured in laboratory calorimeters, coffee cup calorimetry techniques, calculating specific heat capacity, and analyzing enthalpy changes in chemical reactions.',
        fileUrl: 'https://www.youtube.com/embed/JuWtBR-rDQk',
        thumbnailUrl: 'https://img.youtube.com/vi/JuWtBR-rDQk/hqdefault.jpg',
        relatedExperiment: 'Density Determination of Pure Liquids and Aqueous Solutions',
        tags: ['calorimetry', 'thermochemistry', 'CrashCourse', 'enthalpy', 'specific heat', 'youtube'],
        uploadedBy: teacherUser._id,
        viewsCount: 680
      },
      {
        title: 'Core Chemistry Student Lab Safety Guidelines & PPE Rules',
        resourceType: 'video',
        category: 'Safety & Regulations',
        description: 'Student-oriented safety orientation covering proper attire (closed-toe shoes, tied-back hair), handling corrosive acids and alkalis, never pipetting by mouth, and what to do in case of chemical spills or burns.',
        fileUrl: 'https://www.youtube.com/embed/2KDIEFxRdIU',
        thumbnailUrl: 'https://img.youtube.com/vi/2KDIEFxRdIU/hqdefault.jpg',
        relatedExperiment: 'Acid-Base Titration (HCl vs NaOH with Phenolphthalein)',
        tags: ['student guide', 'lab safety', 'PPE', 'corrosives', 'orientation', 'youtube'],
        uploadedBy: teacherUser._id,
        viewsCount: 390
      },
      {
        title: 'pH Scale & Universal Indicator Color Chart',
        resourceType: 'diagram',
        category: 'Acid-Base Chemistry',
        description: 'High-resolution infographic illustrating pH 0 to 14 color spectra, ion ratios, and common acid-base examples.',
        fileUrl: '/assets/ph-scale-diagram.svg',
        thumbnailUrl: '/assets/ph-scale-diagram.svg',
        relatedExperiment: 'pH Measurement and Buffer Solution Analysis',
        tags: ['pH', 'buffer', 'indicator', 'color chart'],
        uploadedBy: teacherUser._id,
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
        uploadedBy: teacherUser._id,
        viewsCount: 98
      },
      {
        title: 'Systematic Inorganic Cation & Anion Separation Scheme',
        resourceType: 'note',
        category: 'Analytical Chemistry',
        description: 'Comprehensive study sheet detailing group reagent additions, precipitates, and confirmation chemistry.',
        fileUrl: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&w=800&q=80',
        thumbnailUrl: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&w=600&q=80',
        relatedExperiment: 'Qualitative Salt Analysis',
        tags: ['salt analysis', 'cation', 'anion', 'Ksp'],
        uploadedBy: teacherUser._id,
        viewsCount: 310
      },
      {
        title: 'Synthesis of Aspirin in the Organic Chemistry Laboratory (Step-by-Step)',
        resourceType: 'video',
        category: 'Organic Chemistry',
        description: 'Complete visual walkthrough of the esterification synthesis of acetylsalicylic acid from salicylic acid and acetic anhydride, crystallization in ice water, Hirsch funnel filtration, and FeCl3 purity verification.',
        fileUrl: 'https://www.youtube.com/embed/Y4NMpO1xI8U',
        thumbnailUrl: 'https://img.youtube.com/vi/Y4NMpO1xI8U/hqdefault.jpg',
        relatedExperiment: 'Synthesis and Purification of Aspirin (Acetylsalicylic Acid)',
        tags: ['aspirin', 'organic chemistry', 'esterification', 'synthesis', 'purification', 'youtube'],
        uploadedBy: teacherUser._id,
        viewsCount: 520
      },
      {
        title: 'Fischer Esterification: Synthesis of Ethyl Acetate and Fruity Esters',
        resourceType: 'video',
        category: 'Organic Chemistry',
        description: 'Laboratory demonstration showing acid-catalyzed condensation of ethanol and glacial acetic acid with concentrated H2SO4, heating in a water bath, and phase separation of sweet-smelling ethyl acetate.',
        fileUrl: 'https://www.youtube.com/embed/hAKktgM4WQ8',
        thumbnailUrl: 'https://img.youtube.com/vi/hAKktgM4WQ8/hqdefault.jpg',
        relatedExperiment: 'Fischer Esterification: Synthesis of Ethyl Acetate (Sweet Fruity Ester)',
        tags: ['esterification', 'ethyl acetate', 'fruity ester', 'organic synthesis', 'youtube'],
        uploadedBy: teacherUser._id,
        viewsCount: 410
      },
      {
        title: 'Total Hardness of Water by Complexometric EDTA Titration Walkthrough',
        resourceType: 'video',
        category: 'Analytical Chemistry',
        description: 'Comprehensive collegiate analytical guide: buffering water samples to pH 10 with NH3/NH4Cl buffer, adding Eriochrome Black T indicator, and titrating with standard 0.01M EDTA to the sharp steel-blue endpoint.',
        fileUrl: 'https://www.youtube.com/embed/FHeVkErd46o',
        thumbnailUrl: 'https://img.youtube.com/vi/FHeVkErd46o/hqdefault.jpg',
        relatedExperiment: 'Determination of Total Hardness in Water by Complexometric EDTA Titration',
        tags: ['EDTA', 'water hardness', 'chelation', 'EBT indicator', 'analytical chemistry', 'youtube'],
        uploadedBy: teacherUser._id,
        viewsCount: 680
      },
      {
        title: 'Single Displacement Reactions & Reactivity Series Laboratory Guide',
        resourceType: 'video',
        category: 'Inorganic Chemistry',
        description: 'Hands-on practical guide demonstrating single displacement of copper from copper(II) sulfate by iron and zinc, observing reddish copper deposition, solution decolorization, and temperature increases.',
        fileUrl: 'https://www.youtube.com/embed/oQz5YEsx7Fo',
        thumbnailUrl: 'https://img.youtube.com/vi/oQz5YEsx7Fo/hqdefault.jpg',
        relatedExperiment: 'Single Displacement Reactions and the Electrochemical Reactivity Series',
        tags: ['single displacement', 'reactivity series', 'redox', 'copper sulfate', 'iron', 'zinc', 'youtube'],
        uploadedBy: teacherUser._id,
        viewsCount: 390
      },
      {
        title: 'Catalytic Decomposition of Hydrogen Peroxide ("Elephant\'s Toothpaste")',
        resourceType: 'video',
        category: 'Chemical Kinetics',
        description: 'Visual kinetics demonstration showing rapid heterogeneous and homogeneous catalytic decomposition of H2O2 with MnO2 and KI catalysts, steam generation, and glowing splint test for oxygen.',
        fileUrl: 'https://www.youtube.com/embed/ezsur0L0L1c',
        thumbnailUrl: 'https://img.youtube.com/vi/ezsur0L0L1c/hqdefault.jpg',
        relatedExperiment: 'Catalytic Decomposition of Hydrogen Peroxide & Chemical Kinetics ("Elephant Toothpaste")',
        tags: ['kinetics', 'catalysis', 'elephant toothpaste', 'hydrogen peroxide', 'oxygen', 'youtube'],
        uploadedBy: teacherUser._id,
        viewsCount: 750
      },
      {
        title: 'Tollens\' Silver Mirror & Fehling\'s Test for Aldehydes (Diagnostic Organic Tests)',
        resourceType: 'video',
        category: 'Organic Chemistry',
        description: 'Classic qualitative organic chemistry tests: preparing fresh Tollens\' reagent [Ag(NH3)2]+, plating a brilliant silver mirror with reducing aldehydes, and reducing Fehling\'s solution to brick-red cuprous oxide.',
        fileUrl: 'https://www.youtube.com/embed/oYB0rSr5gVo',
        thumbnailUrl: 'https://img.youtube.com/vi/oYB0rSr5gVo/hqdefault.jpg',
        relatedExperiment: 'Diagnostic Functional Group Tests for Aldehydes: Tollens\' Silver Mirror & Fehling\'s Reaction',
        tags: ['Tollens test', 'silver mirror', 'Fehlings test', 'aldehydes', 'glucose', 'organic tests', 'youtube'],
        uploadedBy: teacherUser._id,
        viewsCount: 620
      }
    ];

    await LearningResource.insertMany(learningResourcesData);
    console.log(`[Seed] Seeded ${learningResourcesData.length} learning resources.`);

    // 7. Seed Sample Live Practical Classroom Session
    const classroomSession = await ClassroomSession.create({
      sessionCode: 'CHEM01',
      title: 'Virtual Lab Session: Titration & Equivalence Point Analysis',
      description: 'Interactive practical session covering volumetric setup, meniscus reading, and endpoint color identification.',
      teacherId: teacherUser._id,
      experimentId: seededExperiments[0]._id,
      status: 'live',
      scheduledDate: new Date(),
      instructions: 'Welcome students! Please launch the 3D Virtual Lab, calibrate your burette with 0.1M NaOH, and report your concordant titre readings in this classroom chat.',
      participants: [
        {
          userId: teacherUser._id,
          name: teacherUser.name,
          role: 'teacher'
        },
        {
          userId: studentUser._id,
          name: studentUser.name,
          role: 'student'
        }
      ],
      announcements: [
        {
          text: 'Remember to record your initial burette reading to two decimal places (e.g. 0.05 mL)!',
          timestamp: new Date()
        }
      ]
    });

    console.log(`[Seed] Seeded Live Classroom Session: ${classroomSession.sessionCode}`);

    // 8. Seed Sample Practical Reports (for both student accounts)
    const reportData = {
      experimentId: seededExperiments[0]._id,
      title: 'Volumetric Titration of Unknown Hydrochloric Acid',
      aim: 'To determine the concentration of unknown HCl solution using standardized 0.1 M NaOH solution with phenolphthalein indicator.',
      apparatus: 'Burette, Retort Stand, 250mL Conical Flask, 25mL Pipette, White Tile.',
      chemicals: '0.100 M NaOH, Unknown HCl solution, Phenolphthalein indicator solution, Deionized water.',
      procedure: 'Rinsed burette with titrant. Pipetted 25.0 mL of HCl into flask. Added 2 drops indicator. Titrated with continuous swirling until pale pink persistent for 30s.',
      observations: 'Initial Burette Reading: 0.00 mL\nFinal Burette Reading: 24.60 mL\nTitre Volume: 24.60 mL\nSolution transformed from clear colorless to faint pale pink.',
      calculations: 'M1 * V1 = M2 * V2\nM_HCl * 25.00 mL = 0.1000 M * 24.60 mL\nM_HCl = 0.0984 M',
      result: 'The molarity of the unknown hydrochloric acid solution was determined to be 0.0984 M.',
      conclusion: 'The neutralization reaction reached exact equivalence point with 24.60 mL titre. Concordant results demonstrate high precision.',
      status: 'reviewed',
      marksObtained: 19,
      maxMarks: 20,
      teacherFeedback: 'Excellent volumetric calculation and clear documentation of meniscus precision. Great work!',
      reviewedBy: teacherUser._id,
      submittedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      reviewedAt: new Date()
    };

    await PracticalReport.create([
      { ...reportData, studentId: studentUser._id },
      { ...reportData, studentId: studentAlias._id }
    ]);

    // 9. Seed Sample Quiz Attempt
    const seededQuizzes = await Quiz.find();
    if (seededQuizzes.length > 0) {
      await QuizAttempt.create([
        {
          userId: studentUser._id,
          quizId: seededQuizzes[0]._id,
          score: 4,
          totalPoints: 4,
          percentage: 100,
          passed: true,
          timeSpentSeconds: 180,
          answers: [
            { questionIndex: 0, selectedOptionIndex: 1, correctOptionIndex: 1, isCorrect: true },
            { questionIndex: 1, selectedOptionIndex: 1, correctOptionIndex: 1, isCorrect: true },
            { questionIndex: 2, selectedOptionIndex: 1, correctOptionIndex: 1, isCorrect: true },
            { questionIndex: 3, selectedOptionIndex: 1, correctOptionIndex: 1, isCorrect: true }
          ]
        },
        {
          userId: studentAlias._id,
          quizId: seededQuizzes[0]._id,
          score: 4,
          totalPoints: 4,
          percentage: 100,
          passed: true,
          timeSpentSeconds: 180,
          answers: [
            { questionIndex: 0, selectedOptionIndex: 1, correctOptionIndex: 1, isCorrect: true },
            { questionIndex: 1, selectedOptionIndex: 1, correctOptionIndex: 1, isCorrect: true },
            { questionIndex: 2, selectedOptionIndex: 1, correctOptionIndex: 1, isCorrect: true },
            { questionIndex: 3, selectedOptionIndex: 1, correctOptionIndex: 1, isCorrect: true }
          ]
        }
      ]);
    }

    console.log('[Seed] Database seeding completed successfully!');
  } catch (err) {
    console.error('[Seed Error]', err);
    throw err;
  }
};

const ensureSeeded = async () => {
  if (globalThis.__chemSeedCompleted) return;
  if (!globalThis.__chemSeedPromise) {
    globalThis.__chemSeedPromise = (async () => {
      const [userCount, expCount, chemCount] = await Promise.all([
        User.estimatedDocumentCount(),
        Experiment.estimatedDocumentCount(),
        Chemical.estimatedDocumentCount()
      ]);
      if (userCount === 0 && expCount === 0 && chemCount === 0) {
        console.log('[Seed] Empty database detected. Seeding initial 3DChem dataset...');
        await seedDatabase({ reset: false });
      }
      globalThis.__chemSeedCompleted = true;
    })().catch((err) => {
      globalThis.__chemSeedPromise = null;
      throw err;
    });
  }
  return globalThis.__chemSeedPromise;
};

if (require.main === module) {
  seedDatabase({ reset: true })
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = { seedDatabase, ensureSeeded };
