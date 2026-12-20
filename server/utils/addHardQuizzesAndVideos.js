const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Experiment = require('../models/Experiment');
const Quiz = require('../models/Quiz');
const LearningResource = require('../models/LearningResource');

const run = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/chemistry_lab_db';
    await mongoose.connect(mongoUri);
    console.log('[Update] Connected to MongoDB:', mongoUri);

    // Find teacher or admin
    let teacherUser = await User.findOne({ role: 'teacher' });
    if (!teacherUser) teacherUser = await User.findOne({ role: 'admin' });
    const teacherId = teacherUser ? teacherUser._id : null;

    // Fetch experiments for linking
    const experiments = await Experiment.find();
    const expMap = {};
    experiments.forEach(exp => {
      expMap[exp.title] = exp._id;
    });

    // Update existing quizzes with difficulty
    await Quiz.updateOne(
      { title: /Acid-Base Titration Mastery/i },
      { $set: { difficulty: 'Intermediate' } }
    );
    await Quiz.updateOne(
      { title: /Laboratory Safety and Equipment/i },
      { $set: { difficulty: 'Beginner' } }
    );

    // Hard Quizzes to insert
    const hardQuizzes = [
      {
        title: 'Advanced Redox Permanganometry & Stoichiometry (Challenging)',
        description: 'Collegiate analytical evaluation covering autocatalytic reaction dynamics, secondary standards, error analysis in acidic vs neutral media, and multi-step iron ore percentage calculations.',
        experimentId: expMap['Redox Titration: Determination of Fe(II) with Standard Potassium Permanganate'] || null,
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
        createdBy: teacherId
      },
      {
        title: 'Chemical Kinetics, Differential Rate Laws & Arrhenius Activation (Hard)',
        description: 'Advanced quantitative evaluation assessing integrated second-order rate kinetics, two-point Arrhenius activation calculations, and optical scattering limits in colloidal precipitation.',
        experimentId: expMap['Chemical Kinetics: Reaction Rate of Sodium Thiosulfate and HCl'] || null,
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
        createdBy: teacherId
      },
      {
        title: 'Polyprotic Equilibria, Buffer Capacity & Debye-Hückel Ionic Effects (Hard)',
        description: 'Rigorous analytical treatment of multi-stage phosphoric equilibria, Henderson-Hasselbalch boundary failures, and salt hydrolysis thermodynamics.',
        experimentId: expMap['pH Measurement and Buffer Solution Analysis'] || null,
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
        createdBy: teacherId
      },
      {
        title: 'Systematic Qualitative Inorganic Analysis & Complexation Chemistry (Advanced / Olympiad)',
        description: 'Challenging test of selective sulfide precipitation Ksp thermodynamics, amphoteric coordination complexes, and brown-ring electron transfer mechanisms.',
        experimentId: expMap['Qualitative Salt Analysis (Systematic Anion & Cation Detection)'] || null,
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
        createdBy: teacherId
      },
      {
        title: 'Beer-Lambert Law, UV-Vis Spectrophotometry & Solution Optics (Hard)',
        description: 'Instrumental analysis assessment covering optimal absorbance limits (Ringbom curve), polychromatic stray-light saturation, and chromophore dimerization equilibria.',
        experimentId: expMap['pH Measurement and Buffer Solution Analysis'] || null,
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
        createdBy: teacherId
      },
      {
        title: 'Solid State Crystallography, Hydration & Lattice Enthalpy (Hard)',
        description: 'Physical chemistry assessment covering crystal field d-d transitions in hydrated cupric complexes, supersaturation cooling curves, and seed crystal nucleation barriers.',
        experimentId: expMap['Crystallization of Copper(II) Sulfate Pentahydrate'] || null,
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
        createdBy: teacherId
      }
    ];

    for (const q of hardQuizzes) {
      const exists = await Quiz.findOne({ title: q.title });
      if (!exists) {
        await Quiz.create(q);
        console.log(`[Update] Added hard quiz: "${q.title}"`);
      } else {
        await Quiz.updateOne({ _id: exists._id }, { $set: q });
        console.log(`[Update] Updated existing hard quiz: "${q.title}"`);
      }
    }

    // High quality YouTube Chemistry Lab videos
    const youtubeLabVideos = [
      {
        title: 'Setting Up & Performing an Acid-Base Titration',
        resourceType: 'video',
        category: 'Analytical Techniques',
        description: 'Comprehensive laboratory demonstration detailing burette washing, meniscus alignment, rough vs precision drop-by-drop titration, and capturing the faint pink phenolphthalein endpoint.',
        fileUrl: 'https://www.youtube.com/embed/2z4mlE6MK0U',
        thumbnailUrl: 'https://img.youtube.com/vi/2z4mlE6MK0U/hqdefault.jpg',
        relatedExperiment: 'Acid-Base Titration (HCl vs NaOH with Phenolphthalein)',
        tags: ['titration', 'acid-base', 'burette', 'phenolphthalein', 'analytical chemistry', 'youtube'],
        uploadedBy: teacherId,
        viewsCount: 238
      },
      {
        title: 'How To Do Titrations: Apparatus, Pipettes & Endpoints',
        resourceType: 'video',
        category: 'Analytical Techniques',
        description: 'Essential step-by-step practical guide demonstrating how to use a volumetric pipette with filler, rinse burettes, swirl the conical flask, and avoid overshooting the stoichiometric equivalence point.',
        fileUrl: 'https://www.youtube.com/embed/-1nJv0k8zQU',
        thumbnailUrl: 'https://img.youtube.com/vi/-1nJv0k8zQU/hqdefault.jpg',
        relatedExperiment: 'Acid-Base Titration (HCl vs NaOH with Phenolphthalein)',
        tags: ['titration', 'volumetric pipette', 'neutralization', 'calculations', 'lab skills', 'youtube'],
        uploadedBy: teacherId,
        viewsCount: 312
      },
      {
        title: 'Paper Chromatography: Principles, Separation & Rf Calculations',
        resourceType: 'video',
        category: 'Separation & Purification',
        description: 'Detailed laboratory video showing stationary phase chromatography paper preparation, capillary spotting of inks, mobile phase solvent front development, and precise Retention Factor (Rf) calculations.',
        fileUrl: 'https://www.youtube.com/embed/TtAENPSThI4',
        thumbnailUrl: 'https://img.youtube.com/vi/TtAENPSThI4/hqdefault.jpg',
        relatedExperiment: 'Separation of Mixtures by Paper Chromatography',
        tags: ['chromatography', 'Rf value', 'separation', 'capillary action', 'analytical chemistry', 'youtube'],
        uploadedBy: teacherId,
        viewsCount: 420
      },
      {
        title: 'Chemical Kinetics: Reaction Rate of Sodium Thiosulfate & HCl (Disappearing Cross)',
        resourceType: 'video',
        category: 'Chemical Kinetics',
        description: 'Classic kinetics practical demonstration measuring the rate of colloidal sulfur precipitation by timing how long it takes for a black cross under the conical flask to disappear across varying temperatures and concentrations.',
        fileUrl: 'https://www.youtube.com/embed/NY1hnkYv9l4',
        thumbnailUrl: 'https://img.youtube.com/vi/NY1hnkYv9l4/hqdefault.jpg',
        relatedExperiment: 'Chemical Kinetics: Reaction Rate of Sodium Thiosulfate and HCl',
        tags: ['kinetics', 'rate of reaction', 'thiosulfate', 'turbidity', 'activation energy', 'youtube'],
        uploadedBy: teacherId,
        viewsCount: 185
      },
      {
        title: 'Preparation of a Standard Solution in a Volumetric Flask',
        resourceType: 'video',
        category: 'Analytical Techniques',
        description: 'Mastering accurate volumetric chemistry: weighing solute by difference on an analytical balance, quantitative beaker rinsing, transferring via funnel, and inverting the volumetric flask to ensure homogeneity.',
        fileUrl: 'https://www.youtube.com/embed/vDdf774d8H0',
        thumbnailUrl: 'https://img.youtube.com/vi/vDdf774d8H0/hqdefault.jpg',
        relatedExperiment: 'Preparation of 250 mL of 0.100 M Standard Sodium Carbonate Solution',
        tags: ['standard solution', 'volumetric flask', 'primary standard', 'weighing by difference', 'molarity', 'youtube'],
        uploadedBy: teacherId,
        viewsCount: 290
      },
      {
        title: 'Flame Tests for Unknown Metal Cations in the Laboratory',
        resourceType: 'video',
        category: 'Analytical Chemistry',
        description: 'Observing characteristic emission spectra in a non-luminous Bunsen flame: sodium (intense yellow 589nm), potassium (lilac through cobalt glass), calcium (brick red), strontium (crimson), and barium (apple green).',
        fileUrl: 'https://www.youtube.com/embed/o3I52L1h0n4',
        thumbnailUrl: 'https://img.youtube.com/vi/o3I52L1h0n4/hqdefault.jpg',
        relatedExperiment: 'Qualitative Salt Analysis (Systematic Anion & Cation Detection)',
        tags: ['flame test', 'emission spectra', 'cations', 'Bunsen burner', 'qualitative analysis', 'youtube'],
        uploadedBy: teacherId,
        viewsCount: 512
      },
      {
        title: 'Redox Titration: Fe(II) Determination with Potassium Permanganate',
        resourceType: 'video',
        category: 'Analytical Chemistry',
        description: 'Self-indicating redox permanganometry: preparing acidified iron(II) ammonium sulfate (Mohr\'s salt), burette reading against meniscus top, and recognizing the self-indicating persistent faint pink endpoint.',
        fileUrl: 'https://www.youtube.com/embed/31ERPEO35w8',
        thumbnailUrl: 'https://img.youtube.com/vi/31ERPEO35w8/hqdefault.jpg',
        relatedExperiment: 'Redox Titration: Determination of Fe(II) with Standard Potassium Permanganate',
        tags: ['redox titration', 'permanganate', 'Mohr\'s salt', 'iron determination', 'oxidation-reduction', 'youtube'],
        uploadedBy: teacherId,
        viewsCount: 198
      },
      {
        title: 'How to Grow Large Copper(II) Sulfate Pentahydrate Crystals',
        resourceType: 'video',
        category: 'Physical Chemistry',
        description: 'Step-by-step laboratory technique for creating a hot supersaturated solution of copper sulfate, seeding with a single rhombic crystal on a filament, and controlled slow cooling to grow monocrystalline blue gems.',
        fileUrl: 'https://www.youtube.com/embed/m_9bpZep1OM',
        thumbnailUrl: 'https://img.youtube.com/vi/m_9bpZep1OM/hqdefault.jpg',
        relatedExperiment: 'Crystallization of Copper(II) Sulfate Pentahydrate',
        tags: ['crystallization', 'copper sulfate', 'supersaturation', 'crystal growth', 'physical chemistry', 'youtube'],
        uploadedBy: teacherId,
        viewsCount: 345
      },
      {
        title: 'Laboratory Safety Rules, Chemical Hazard PPE & Emergency Response',
        resourceType: 'video',
        category: 'Safety & Regulations',
        description: 'Core safety standards for the academic chemistry laboratory: proper PPE selection, acid dilution protocols (Always Add Acid), eyewash station and safety shower operations, and chemical waste segregation.',
        fileUrl: 'https://www.youtube.com/embed/k32m-802_8Q',
        thumbnailUrl: 'https://img.youtube.com/vi/k32m-802_8Q/hqdefault.jpg',
        relatedExperiment: 'Acid-Base Titration (HCl vs NaOH with Phenolphthalein)',
        tags: ['lab safety', 'PPE', 'chemical hazards', 'SDS', 'emergency protocols', 'youtube'],
        uploadedBy: teacherId,
        viewsCount: 470
      },
      {
        title: 'Qualitative Salt Analysis: Systematic Cation & Anion Tests',
        resourceType: 'video',
        category: 'Analytical Chemistry',
        description: 'Systematic elimination and confirmatory chemical tests for carbonates, chlorides, sulfates, nitrates (brown ring test), ammonium, aluminum, lead, and copper in micro-scale test tubes.',
        fileUrl: 'https://www.youtube.com/embed/bKjA5VvO_jM',
        thumbnailUrl: 'https://img.youtube.com/vi/bKjA5VvO_jM/hqdefault.jpg',
        relatedExperiment: 'Qualitative Salt Analysis (Systematic Anion & Cation Detection)',
        tags: ['salt analysis', 'brown ring test', 'precipitates', 'qualitative chemistry', 'inorganic', 'youtube'],
        uploadedBy: teacherId,
        viewsCount: 260
      },
      {
        title: 'Beer-Lambert Law & UV-Vis Spectrophotometer Operation',
        resourceType: 'video',
        category: 'Analytical Techniques',
        description: 'Operational guide for UV-Vis spectrophotometers: cuvette handling without fingerprint smudges, solvent blank calibration, wavelength selection at λmax, and generating linear calibration curves.',
        fileUrl: 'https://www.youtube.com/embed/9H_Pb6yZ3HY',
        thumbnailUrl: 'https://img.youtube.com/vi/9H_Pb6yZ3HY/hqdefault.jpg',
        relatedExperiment: 'pH Measurement and Buffer Solution Analysis',
        tags: ['spectrophotometry', 'Beer-Lambert', 'absorbance', 'cuvette', 'analytical instrumentation', 'youtube'],
        uploadedBy: teacherId,
        viewsCount: 210
      },
      {
        title: 'Calibrating a pH Meter & Buffer Solutions Preparation',
        resourceType: 'video',
        category: 'Acid-Base Chemistry',
        description: 'Two-point glass electrode calibration using standard pH 4.01, 7.00, and 10.01 reference buffers, rinsing with deionized water, and avoiding potassium chloride filling solution contamination.',
        fileUrl: 'https://www.youtube.com/embed/_7O8V0e6Ntc',
        thumbnailUrl: 'https://img.youtube.com/vi/_7O8V0e6Ntc/hqdefault.jpg',
        relatedExperiment: 'pH Measurement and Buffer Solution Analysis',
        tags: ['pH meter', 'glass electrode', 'buffer solution', 'calibration', 'acid-base', 'youtube'],
        uploadedBy: teacherId,
        viewsCount: 388
      }
    ];

    // Remove old placeholder video if desired or keep it
    await LearningResource.deleteOne({ fileUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ' });

    for (const v of youtubeLabVideos) {
      const exists = await LearningResource.findOne({ fileUrl: v.fileUrl });
      if (!exists) {
        await LearningResource.create(v);
        console.log(`[Update] Added YouTube lab video: "${v.title}"`);
      } else {
        await LearningResource.updateOne({ _id: exists._id }, { $set: v });
        console.log(`[Update] Updated YouTube lab video: "${v.title}"`);
      }
    }

    const totalQuizzes = await Quiz.countDocuments();
    const totalResources = await LearningResource.countDocuments();
    console.log(`[Update Done] Total Quizzes in DB: ${totalQuizzes}, Total Resources: ${totalResources}`);

    process.exit(0);
  } catch (err) {
    console.error('[Update Error]:', err);
    process.exit(1);
  }
};

run();
