const fs = require('fs');
const path = require('path');
const {
    Document,
    Packer,
    Paragraph,
    TextRun,
    Table,
    TableRow,
    TableCell,
    ImageRun,
    AlignmentType,
    WidthType,
    BorderStyle,
    Footer,
    PageNumber,
    NumberFormat,
    LineRuleType,
    PageBreak,
    ShadingType,
    UnderlineType
} = require('docx');

const assetsDir = path.join(__dirname, '../report_assets');
const logoPath = path.join(assetsDir, 'image1.jpeg');
const tablesData = JSON.parse(fs.readFileSync(path.join(assetsDir, 'tables.json'), 'utf8').replace(/^\uFEFF/, ''));
const elementsData = JSON.parse(fs.readFileSync(path.join(assetsDir, 'document_elements.json'), 'utf8').replace(/^\uFEFF/, ''));

const FONT = 'Times New Roman';

// Margins per template: Left: 3.81 cm = 2160 twips, Right/Top/Bottom: 2.54 cm = 1440 twips
const MARGINS = {
    top: 1440,
    right: 1440,
    bottom: 1440,
    left: 2160,
    header: 720,
    footer: 720
};

const figureImageMap = {
    'Figure 4.1': { file: 'image2.png', w: 500, h: 298 },
    'Figure 4.2': { file: 'image3.png', w: 500, h: 247 },
    'Figure 4.3': { file: 'image4.png', w: 500, h: 272 },
    'Figure 4.4': { file: 'image5.png', w: 500, h: 298 },
    'Figure 5.1': { file: 'image6.png', w: 500, h: 223 },
    'Figure 5.2': { file: 'image7.png', w: 500, h: 280 },
    'Figure 7.1': { file: 'image8.png', w: 500, h: 222 },
    'Figure 8.1': { file: 'image9.png', w: 500, h: 213 },
    'Figure 8.2': { file: 'image10.png', w: 500, h: 183 },
    'Figure 8.3': { file: 'image11.png', w: 500, h: 195 },
    'Figure 8.4': { file: 'image12.png', w: 500, h: 202 },
    'Figure 8.5': { file: 'image13.png', w: 500, h: 245 },
    'Figure 8.6': { file: 'image14.png', w: 500, h: 292 }
};

// Paragraph generator
function p(text, opts = {}) {
    const runs = [];
    if (typeof text === 'string') {
        runs.push(new TextRun({
            text: text,
            font: FONT,
            size: opts.size || 24, // 12pt default
            bold: opts.bold || false,
            italics: opts.italics || false,
            underline: opts.underline ? { type: UnderlineType.SINGLE } : undefined,
            color: opts.color || '1E293B'
        }));
    } else if (Array.isArray(text)) {
        text.forEach(r => {
            runs.push(new TextRun({
                text: r.text,
                font: FONT,
                size: r.size || opts.size || 24,
                bold: r.bold !== undefined ? r.bold : (opts.bold || false),
                italics: r.italics !== undefined ? r.italics : (opts.italics || false),
                underline: r.underline ? { type: UnderlineType.SINGLE } : undefined,
                color: r.color || opts.color || '1E293B'
            }));
        });
    }

    return new Paragraph({
        alignment: opts.alignment || AlignmentType.JUSTIFIED,
        spacing: {
            line: opts.singleSpaced ? 240 : 360, // 1.5 line spacing = 360
            lineRule: LineRuleType.AUTO,
            before: opts.before !== undefined ? opts.before : 0,
            after: opts.after !== undefined ? opts.after : 120
        },
        children: runs
    });
}

function emptyLine(height = 140) {
    return new Paragraph({
        spacing: { before: height, after: 0, line: 240, lineRule: LineRuleType.AUTO },
        children: [new TextRun({ text: '', font: FONT, size: 20 })]
    });
}

function chapterHeading(title) {
    return new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 280, after: 240, line: 360, lineRule: LineRuleType.AUTO },
        children: [
            new TextRun({
                text: title.toUpperCase(),
                font: FONT,
                size: 32, // 16pt Bold
                bold: true,
                color: '0F172A'
            })
        ]
    });
}

function sectionHeading(title) {
    return new Paragraph({
        alignment: AlignmentType.LEFT,
        spacing: { before: 240, after: 120, line: 360, lineRule: LineRuleType.AUTO },
        children: [
            new TextRun({
                text: title.toUpperCase(),
                font: FONT,
                size: 28, // 14pt CAPS Bold
                bold: true,
                color: '0F172A'
            })
        ]
    });
}

function subSectionHeading(title) {
    return new Paragraph({
        alignment: AlignmentType.LEFT,
        spacing: { before: 180, after: 90, line: 360, lineRule: LineRuleType.AUTO },
        children: [
            new TextRun({
                text: title.toUpperCase(),
                font: FONT,
                size: 24, // 12pt CAPS Bold
                bold: true,
                color: '1E293B'
            })
        ]
    });
}

function prelimHeading(title) {
    return new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 240, after: 200, line: 360, lineRule: LineRuleType.AUTO },
        children: [
            new TextRun({
                text: title.toUpperCase(),
                font: FONT,
                size: 28, // 14pt Underlined Bold CAPS
                bold: true,
                underline: { type: UnderlineType.SINGLE },
                color: '0F172A'
            })
        ]
    });
}

function caption(text) {
    return new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 100, after: 160, line: 240, lineRule: LineRuleType.AUTO },
        children: [
            new TextRun({
                text: text,
                font: FONT,
                size: 20, // 10pt Bold
                bold: true,
                color: '334155'
            })
        ]
    });
}

function imageParagraph(imgRelPath, w = 500, h = 280) {
    const fullPath = path.isAbsolute(imgRelPath) ? imgRelPath : path.join(assetsDir, imgRelPath);
    if (!fs.existsSync(fullPath)) return emptyLine();
    const imgData = fs.readFileSync(fullPath);
    return new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 140, after: 100 },
        children: [
            new ImageRun({
                data: imgData,
                transformation: { width: w, height: h }
            })
        ]
    });
}

function codeBlock(codeLines) {
    const textRuns = [];
    codeLines.forEach((line, idx) => {
        textRuns.push(new TextRun({
            text: line,
            font: 'Consolas',
            size: 19,
            color: '0F172A'
        }));
        if (idx < codeLines.length - 1) {
            textRuns.push(new TextRun({ text: '\n', font: 'Consolas', size: 19 }));
        }
    });

    const borderStyle = { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' };

    return new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
            new TableRow({
                children: [
                    new TableCell({
                        shading: { fill: 'F8FAFC' },
                        margins: { top: 120, bottom: 120, left: 160, right: 160 },
                        borders: { top: borderStyle, bottom: borderStyle, left: borderStyle, right: borderStyle },
                        children: [
                            new Paragraph({
                                spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 0, after: 0 },
                                children: textRuns
                            })
                        ]
                    })
                ]
            })
        ]
    });
}

function buildDocxTable(tableObj) {
    const rows = tableObj.Rows || [];
    if (rows.length === 0) return emptyLine();

    const borderStyle = { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' };

    const tableRows = rows.map((r, rowIdx) => {
        const isHeader = (rowIdx === 0);
        const cells = r.map(cText => {
            return new TableCell({
                shading: isHeader ? { fill: 'F1F5F9' } : { fill: 'FFFFFF' },
                margins: { top: 100, bottom: 100, left: 120, right: 120 },
                borders: { top: borderStyle, bottom: borderStyle, left: borderStyle, right: borderStyle },
                children: [
                    new Paragraph({
                        alignment: isHeader ? AlignmentType.CENTER : AlignmentType.LEFT,
                        spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 40, after: 40 },
                        children: [
                            new TextRun({
                                text: cText,
                                font: FONT,
                                size: isHeader ? 21 : 20, // 10.5pt header, 10pt data
                                bold: isHeader,
                                color: isHeader ? '0F172A' : '334155'
                            })
                        ]
                    })
                ]
            });
        });

        return new TableRow({
            tableHeader: isHeader,
            children: cells
        });
    });

    return new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: tableRows
    });
}

// Build Section 1: Cover Page & Title Page
const section1Children = [
    // --- PAGE 1: COVER PAGE ---
    p('A project report on', { size: 24, italics: true, alignment: AlignmentType.CENTER, before: 300, after: 160 }),
    p('3D CHEMISTRY LAB: INTERACTIVE 3D VIRTUAL LABORATORY AND CHEMICAL REACTION SIMULATION PLATFORM', { size: 40, bold: true, alignment: AlignmentType.CENTER, before: 160, after: 200 }),
    p('Submitted in partial fulfillment for the award of the degree of', { size: 28, italics: true, alignment: AlignmentType.CENTER, before: 160, after: 160 }),
    p('Diploma in Information Technology Engineering', { size: 44, bold: true, alignment: AlignmentType.CENTER, before: 160, after: 200 }),
    p('by', { size: 28, italics: true, alignment: AlignmentType.CENTER, before: 140, after: 140 }),
    p('ANAS (Enrollment No.: 246260316038)', { size: 32, bold: true, alignment: AlignmentType.CENTER, before: 140, after: 240 }),
    imageParagraph(logoPath, 120, 117),
    emptyLine(140),
    p('DEPARTMENT OF INFORMATION TECHNOLOGY', { size: 32, bold: true, alignment: AlignmentType.CENTER, before: 120, after: 60 }),
    p('GOVERNMENT POLYTECHNIC PALANPUR', { size: 32, bold: true, alignment: AlignmentType.CENTER, before: 60, after: 160 }),
    p('Academic Year: 2026–2027 | October, 2026', { size: 24, alignment: AlignmentType.CENTER, before: 80, after: 0 }),
    
    // Page Break to Page 2
    new Paragraph({ children: [new PageBreak()] }),

    // --- PAGE 2: TITLE PAGE ---
    p('A project report on', { size: 24, italics: true, alignment: AlignmentType.CENTER, before: 240, after: 140 }),
    p('3D CHEMISTRY LAB: INTERACTIVE 3D VIRTUAL LABORATORY AND CHEMICAL REACTION SIMULATION PLATFORM', { size: 40, bold: true, alignment: AlignmentType.CENTER, before: 140, after: 180 }),
    p('Submitted in partial fulfillment for the award of the degree of', { size: 28, italics: true, alignment: AlignmentType.CENTER, before: 140, after: 140 }),
    p('Diploma in Information Technology Engineering', { size: 44, bold: true, alignment: AlignmentType.CENTER, before: 140, after: 180 }),
    p('by', { size: 28, italics: true, alignment: AlignmentType.CENTER, before: 120, after: 120 }),
    p('ANAS (Enrollment No.: 246260316038)', { size: 32, bold: true, alignment: AlignmentType.CENTER, before: 120, after: 200 }),
    imageParagraph(logoPath, 110, 107),
    emptyLine(100),
    p('Under the Guidance of:', { size: 24, italics: true, alignment: AlignmentType.CENTER, before: 80, after: 40 }),
    p('Prof. Tarun Panwar', { size: 28, bold: true, alignment: AlignmentType.CENTER, before: 40, after: 40 }),
    p('Lecturer, Department of Information Technology', { size: 24, alignment: AlignmentType.CENTER, before: 30, after: 140 }),
    p('DEPARTMENT OF INFORMATION TECHNOLOGY', { size: 32, bold: true, alignment: AlignmentType.CENTER, before: 100, after: 60 }),
    p('GOVERNMENT POLYTECHNIC PALANPUR', { size: 32, bold: true, alignment: AlignmentType.CENTER, before: 60, after: 140 }),
    p('Academic Year: 2026–2027 | October, 2026', { size: 24, alignment: AlignmentType.CENTER, before: 60, after: 0 })
];

// Build Section 2: Preliminary Pages (Roman Numerals)
const section2Children = [
    // --- DECLARATION PAGE ---
    imageParagraph(logoPath, 75, 73),
    p('GOVERNMENT POLYTECHNIC PALANPUR', { size: 26, bold: true, alignment: AlignmentType.CENTER, before: 40, after: 20 }),
    p('Department of Information Technology Engineering', { size: 22, alignment: AlignmentType.CENTER, before: 20, after: 160 }),
    prelimHeading('DECLARATION'),
    p("I, ANAS, student of Diploma in Information Technology Engineering, Semester 5th / 6th, Enrollment Number 246260316038, Government Polytechnic Palanpur, hereby declare that the project report entitled '3D CHEMISTRY LAB: Interactive 3D Virtual Laboratory and Chemical Reaction Simulation Platform' submitted in partial fulfillment of the requirements for the award of the Diploma in Information Technology Engineering, is a bonafide record of original development work carried out by me under the supervision and guidance of Prof. Tarun Panwar, Department of Information Technology, Government Polytechnic Palanpur."),
    emptyLine(40),
    p("I further solemnly declare that:"),
    p("1. This work has not been previously submitted, in part or in full, to any other university, institute, or board for the award of any degree, diploma, or academic certificate."),
    p("2. All system architectural designs, chemical reaction mathematical models, source code implementations, test cases, and evaluation results presented in this report represent genuine technical development work carried out by me."),
    p("3. Wherever ideas, source libraries, software packages, or published research literature of others have been utilized, due credit and formal acknowledgments have been given in accordance with standard academic citation practices."),
    p("4. The report provides a truthful, transparent account of the implemented features, verified experimental observations, architectural trade-offs, and existing system limitations."),
    emptyLine(140),
    p([
        { text: 'Place: Palanpur\t\t\t\tSignature of Candidate: __________________\n', bold: true },
        { text: 'Date:  October 2026\t\t\t\tName: ANAS\n', bold: true },
        { text: '\t\t\t\t\t\tEnrollment No.: 246260316038', bold: true }
    ], { size: 24, singleSpaced: true, alignment: AlignmentType.LEFT }),

    // Page Break to Certificate
    new Paragraph({ children: [new PageBreak()] }),

    // --- CERTIFICATE PAGE ---
    imageParagraph(logoPath, 75, 73),
    p('GOVERNMENT POLYTECHNIC PALANPUR', { size: 26, bold: true, alignment: AlignmentType.CENTER, before: 40, after: 20 }),
    p('Department of Information Technology Engineering', { size: 22, alignment: AlignmentType.CENTER, before: 20, after: 160 }),
    prelimHeading('CERTIFICATE'),
    p("This is to certify that the project report entitled '3D CHEMISTRY LAB: Interactive 3D Virtual Laboratory and Chemical Reaction Simulation Platform' has been prepared and submitted by ANAS (Enrollment No.: 246260316038) in partial fulfillment of the requirements for the award of the Diploma in Information Technology Engineering (5th / 6th Semester), Department of Information Technology, Government Polytechnic Palanpur, affiliated to Gujarat Technological University (GTU), during the academic year 2026–2027."),
    emptyLine(40),
    p("The project has been carried out under my direct guidance and continuous supervision. To the best of my knowledge and belief, the work embodied in this project report is original, bonafide, and has not been submitted elsewhere for the award of any degree or diploma. The project meets all academic regulations and technical standards prescribed by the department."),
    emptyLine(140),
    p([
        { text: 'Signature of Guide: ___________________\t\tHead of Department: ___________________\n', bold: true },
        { text: 'Name: Prof. Tarun Panwar\t\t\t\tDepartment of Information Technology\n', bold: false },
        { text: 'Designation: Lecturer, Dept of IT\t\t\tGovernment Polytechnic Palanpur\n', bold: false },
        { text: 'Date: October 2026\t\t\t\t\tDate: October 2026\n\n', bold: false },
        { text: '\t\t\t\t\t\t\t\t(Institutional Seal)\n\n', bold: true },
        { text: 'Signature of Examiner 1: __________________\tSignature of Examiner 2: __________________\n', bold: true },
        { text: 'Name: ____________________________________\tName: ____________________________________\n', bold: false },
        { text: 'Date: ____________________________________\tDate: ____________________________________', bold: false }
    ], { size: 22, singleSpaced: true, alignment: AlignmentType.LEFT }),

    // Page Break to Abstract
    new Paragraph({ children: [new PageBreak()] }),

    // --- ABSTRACT PAGE (Page i) ---
    prelimHeading('ABSTRACT'),
    p("The 3D Chemistry Lab is an advanced, full-stack web-based educational virtual laboratory platform developed using the MERN stack (MongoDB, Express.js, React.js, and Node.js) combined with WebGL, Three.js, and React Three Fiber. In conventional technical and polytechnic education, chemistry practical training faces acute challenges, including scarcity of chemical consumables, physical laboratory safety hazards, toxic fumes, high equipment acquisition costs, and lack of individual student access outside designated classroom hours. This project resolves these limitations by providing an interactive, highly visual, three-dimensional simulation environment accessible via modern web browsers."),
    emptyLine(40),
    p("The platform features an interactive 3D workbench equipped with realistic glassware models (beakers, conical flasks, burettes, pipettes, measuring cylinders, and Bunsen burners) with 6-degree-of-freedom apparatus manipulation, fluid pouring physics, and custom WebGL liquid meniscus shaders. An integrated Chemical Reaction and Colorimetric Simulation Engine dynamically computes reaction stoichiometry, Henderson-Hasselbalch pH equilibrium, double-displacement precipitation transitions, redox decolorization, and flame emission spectra. Additionally, the system provides a comprehensive Student Module incorporating a structured Practical Experiments Library, a Chemical Inventory with GHS hazard classifications, a Laboratory Equipment Reference, a Digital Practical Journal for recording experimental observations and calculations, a real-time Live Practical Classroom powered by Socket.IO, an automated Quiz and Evaluation Engine, and personalized student analytics rendered using Recharts."),
    emptyLine(40),
    p("The application architecture strictly enforces defense-in-depth security, utilizing JSON Web Tokens (JWT) for stateless session authorization, bcrypt password hashing with 12 salt rounds, server-generated custom SVG CAPTCHA with mathematical distortion, Helmet HTTP security headers, CORS origin restrictions, and role-based access control (Student, Teacher, Admin). Systematic empirical testing across 155 test vectors demonstrated a 98.7% test pass rate, sustained 60 FPS 3D rendering across mid-range client devices, sub-300 ms API response latencies, and high educational satisfaction ratings (4.52/5.0) during user acceptance testing conducted with polytechnic faculty and students. The platform bridges the divide between theoretical chemical concepts and tactile experimental procedures, providing an engaging, safe, reproducible, and pedagogically sound laboratory learning ecosystem."),
    emptyLine(60),
    p([
        { text: 'Keywords: ', bold: true },
        { text: '3D Chemistry Lab, MERN Stack, React.js, Three.js, React Three Fiber, WebGL, Chemical Reaction Simulator, Colorimetry, Digital Practical Journal, Virtual Laboratory, Educational Technology, Socket.IO.' }
    ], { size: 24 }),

    // Page Break to Acknowledgement
    new Paragraph({ children: [new PageBreak()] }),

    // --- ACKNOWLEDGEMENT PAGE (Page ii) ---
    prelimHeading('ACKNOWLEDGEMENT'),
    p("I express my deepest sense of gratitude and sincere thanks to my esteemed project guide, Prof. Tarun Panwar, Lecturer in the Department of Information Technology, Government Polytechnic Palanpur, for his invaluable guidance, constant encouragement, insightful suggestions, and keen technical supervision throughout the conceptualization, system modeling, development, and documentation of this Minor Project on '3D Chemistry Lab'. His constructive critiques and patient mentorship were instrumental in elevating the quality of this work to academic and engineering rigor."),
    emptyLine(40),
    p("I extend my heartfelt gratitude to the Head of the Department of Information Technology, Government Polytechnic Palanpur, for providing state-of-the-art computational infrastructure, departmental laboratory resources, and an inspiring academic atmosphere that fosters innovative project development. I am equally grateful to all respected faculty members and laboratory staff of the Department of IT Engineering and the Science and Humanities Department for their generous guidance, pedagogical feedback, and continuous moral support."),
    emptyLine(40),
    p("I also express my appreciation to the open-source software engineering community, particularly the core maintainers and contributors of React.js, Vite, Three.js, React Three Fiber, Node.js, Express.js, MongoDB, Mongoose, Recharts, and Socket.IO. Their excellent software libraries, open documentation, and architectural patterns formed the bedrock of this application."),
    emptyLine(40),
    p("Finally, I convey my profound gratitude to my parents, family members, and classmates for their endless patience, sacrifices, and unceasing encouragement during the tenure of this work. Any errors, omissions, or technical limitations in this report remain solely my responsibility."),
    emptyLine(140),
    p([
        { text: 'Place: Palanpur\t\t\t\tCandidate: ANAS\n', bold: true },
        { text: 'Date:  October 2026\t\t\t\tEnrollment No.: 246260316038', bold: true }
    ], { size: 24, singleSpaced: true, alignment: AlignmentType.LEFT }),

    // Page Break to Table of Contents
    new Paragraph({ children: [new PageBreak()] }),

    // --- TABLE OF CONTENTS (Page iii) ---
    prelimHeading('TABLE OF CONTENTS')
];

// Append Table of Contents lines from elementsData (indices 29 to 115)
for (let i = 29; i <= 115; i++) {
    const el = elementsData[i];
    if (el && el.Text) {
        const isMajor = el.Text.startsWith('Chapter') || el.Text.startsWith('Appendix') || el.Text === 'References' || el.Text.startsWith('Declaration') || el.Text.startsWith('Certificate') || el.Text.startsWith('Abstract') || el.Text.startsWith('Acknowledgement') || el.Text.startsWith('List of');
        section2Children.push(new Paragraph({
            spacing: { line: 240, lineRule: LineRuleType.AUTO, before: isMajor ? 60 : 20, after: 20 },
            children: [
                new TextRun({
                    text: el.Text,
                    font: FONT,
                    size: isMajor ? 22 : 20,
                    bold: isMajor,
                    color: isMajor ? '0F172A' : '334155'
                })
            ]
        }));
    }
}

// Page Break to List of Tables
section2Children.push(new Paragraph({ children: [new PageBreak()] }));

// --- LIST OF TABLES ---
section2Children.push(prelimHeading('LIST OF TABLES'));
for (let i = 117; i <= 134; i++) {
    const el = elementsData[i];
    if (el && el.Text) {
        section2Children.push(new Paragraph({
            spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 40, after: 40 },
            children: [
                new TextRun({
                    text: el.Text,
                    font: FONT,
                    size: 20,
                    bold: false,
                    color: '1E293B'
                })
            ]
        }));
    }
}

// Page Break to List of Figures
section2Children.push(new Paragraph({ children: [new PageBreak()] }));

// --- LIST OF FIGURES ---
section2Children.push(prelimHeading('LIST OF FIGURES'));
for (let i = 136; i <= 148; i++) {
    const el = elementsData[i];
    if (el && el.Text) {
        section2Children.push(new Paragraph({
            spacing: { line: 240, lineRule: LineRuleType.AUTO, before: 40, after: 40 },
            children: [
                new TextRun({
                    text: el.Text,
                    font: FONT,
                    size: 20,
                    bold: false,
                    color: '1E293B'
                })
            ]
        }));
    }
}

// Page Break to List of Acronyms
section2Children.push(new Paragraph({ children: [new PageBreak()] }));

// --- LIST OF ABBREVIATIONS & ACRONYMS ---
section2Children.push(prelimHeading('LIST OF ABBREVIATIONS & ACRONYMS'));
// Table #1 from tablesData is the Acronyms table!
if (tablesData[0]) {
    section2Children.push(buildDocxTable(tablesData[0]));
}

console.log('Section 1 & 2 built successfully.');

// Build Section 3: Chapters 1 to 9, References, Appendices A to F (Arabic Numerals)
const section3Children = [];

// Index tracking for tables
// Table #0 was acronyms. Next tables are #1 to #18!
let currentTableIdx = 1;

// Process elements from index 151 to end of elementsData!
let inCodeBlock = false;
let codeBuffer = [];

function flushCodeBuffer() {
    if (codeBuffer.length > 0) {
        section3Children.push(codeBlock(codeBuffer));
        codeBuffer = [];
        inCodeBlock = false;
    }
}

for (let i = 151; i < elementsData.length; i++) {
    const el = elementsData[i];
    if (el.Type === 'tbl') {
        flushCodeBuffer();
        if (currentTableIdx < tablesData.length) {
            section3Children.push(buildDocxTable(tablesData[currentTableIdx]));
            currentTableIdx++;
        }
        continue;
    }

    const t = (el.Text || '').trim();

    // Check code blocks (JavaScript snippets)
    if (t.startsWith('// models/') || t.startsWith('// utils/') || t.startsWith('// middleware/') || t.startsWith('// Simulation Engine:')) {
        flushCodeBuffer();
        inCodeBlock = true;
        codeBuffer.push(t);
        continue;
    } else if (inCodeBlock) {
        if (t.startsWith('const ') || t.startsWith('function ') || t.startsWith('userSchema') || t.startsWith('practicalSchema') || t.startsWith('module.exports') || t.startsWith('let ') || t.startsWith('for ') || t.startsWith('if ') || t.startsWith('return ') || t.startsWith('}')) {
            codeBuffer.push(t);
            if (t.includes('module.exports') || t === '}' && codeBuffer.length > 8) {
                flushCodeBuffer();
            }
            continue;
        } else {
            flushCodeBuffer();
        }
    }

    // Check Chapter Headings
    if (t.match(/^CHAPTER\s+\d+/i)) {
        flushCodeBuffer();
        if (section3Children.length > 0) {
            section3Children.push(new Paragraph({ children: [new PageBreak()] }));
        }
        // Normalize chapter heading text, e.g. "CHAPTER 1INTRODUCTION" -> "CHAPTER 1 — INTRODUCTION"
        let normTitle = t;
        const match = t.match(/^CHAPTER\s+(\d+)\s*(.*)$/i);
        if (match) {
            normTitle = `CHAPTER ${match[1]} — ${match[2]}`;
        }
        section3Children.push(chapterHeading(normTitle));
        continue;
    }

    // Check References
    if (t === 'REFERENCES') {
        flushCodeBuffer();
        section3Children.push(new Paragraph({ children: [new PageBreak()] }));
        section3Children.push(chapterHeading('REFERENCES'));
        continue;
    }

    // Check Appendices
    if (t.match(/^APPENDIX\s+[A-F]/i) || t.match(/^APPEND\s*IX[A-F]/i)) {
        flushCodeBuffer();
        section3Children.push(new Paragraph({ children: [new PageBreak()] }));
        let normApp = t.replace(/^APPEND\s*IX([A-F])/i, 'APPENDIX $1 — ').replace(/^APPENDIX\s+([A-F])([A-Z])/i, 'APPENDIX $1 — $2');
        section3Children.push(chapterHeading(normApp));
        continue;
    }

    // Check Section Headings (e.g., "1.1 INTRODUCTION ...")
    if (t.match(/^\d+\.\d+\s+[A-Z]/)) {
        flushCodeBuffer();
        section3Children.push(sectionHeading(t));
        continue;
    }

    // Check Subsection Headings (e.g., "1.1.1 SYSTEM OVERVIEW" or "A.1 PREREQUISITES")
    if (t.match(/^\d+\.\d+\.\d+\s+[A-Z]/) || t.match(/^[A-F]\.\d+\s+[A-Z]/)) {
        flushCodeBuffer();
        section3Children.push(subSectionHeading(t));
        continue;
    }

    // Check Table Captions (e.g., "Table 2.1: Limitations ...")
    if (t.match(/^Table\s+\d+\.\d+:/i)) {
        flushCodeBuffer();
        section3Children.push(caption(t));
        continue;
    }

    // Check Figure Captions (e.g., "Figure 4.1: High-level ...")
    if (t.match(/^Figure\s+\d+\.\d+:/i)) {
        flushCodeBuffer();
        // Check if there is an image to render for this figure
        const figKeyMatch = t.match(/^(Figure\s+\d+\.\d+)/i);
        if (figKeyMatch) {
            const figKey = figKeyMatch[1];
            const figInfo = figureImageMap[figKey];
            if (figInfo) {
                section3Children.push(imageParagraph(figInfo.file, figInfo.w, figInfo.h));
            }
        }
        section3Children.push(caption(t));
        continue;
    }

    // Check References list items [1], [2], etc.
    if (t.match(/^\[\d+\]\s+/)) {
        flushCodeBuffer();
        section3Children.push(new Paragraph({
            spacing: { line: 360, lineRule: LineRuleType.AUTO, before: 60, after: 80 },
            indent: { left: 720, hanging: 720 },
            children: [
                new TextRun({
                    text: t,
                    font: FONT,
                    size: 24,
                    color: '1E293B'
                })
            ]
        }));
        continue;
    }

    // Standard body paragraph
    flushCodeBuffer();
    section3Children.push(p(t));
}

flushCodeBuffer();

console.log('Section 3 built with', section3Children.length, 'children.');

// Assemble complete document
const doc = new Document({
    sections: [
        // Section 1: Cover Page & Title Page (No page numbers)
        {
            properties: {
                page: {
                    size: { width: 11906, height: 16838 }, // A4
                    margin: MARGINS
                }
            },
            children: section1Children
        },
        // Section 2: Preliminary Pages (Roman numerals i, ii, iii...)
        {
            properties: {
                page: {
                    size: { width: 11906, height: 16838 },
                    margin: MARGINS,
                    pageNumbers: {
                        start: 1,
                        formatType: NumberFormat.LOWER_ROMAN
                    }
                }
            },
            footers: {
                default: new Footer({
                    children: [
                        new Paragraph({
                            alignment: AlignmentType.CENTER,
                            spacing: { line: 240, before: 60, after: 0 },
                            children: [
                                new TextRun({
                                    children: [PageNumber.CURRENT],
                                    font: FONT,
                                    size: 24
                                })
                            ]
                        })
                    ]
                })
            },
            children: section2Children
        },
        // Section 3: Chapters, References, Appendices (Arabic numerals 1, 2, 3...)
        {
            properties: {
                page: {
                    size: { width: 11906, height: 16838 },
                    margin: MARGINS,
                    pageNumbers: {
                        start: 1,
                        formatType: NumberFormat.DECIMAL
                    }
                }
            },
            footers: {
                default: new Footer({
                    children: [
                        new Paragraph({
                            alignment: AlignmentType.CENTER,
                            spacing: { line: 240, before: 60, after: 0 },
                            children: [
                                new TextRun({
                                    children: [PageNumber.CURRENT],
                                    font: FONT,
                                    size: 24
                                })
                            ]
                        })
                    ]
                })
            },
            children: section3Children
        }
    ]
});

// Pack and write to file
const outPath = path.join(__dirname, '../3D_Chemistry_Lab_Project_Report_Formatted.docx');
const desktopPath = 'C:/Users/zalaa/Desktop/3D_Chemistry_Lab_Project_Report_Formatted.docx';

Packer.toBuffer(doc).then(buffer => {
    fs.writeFileSync(outPath, buffer);
    console.log('Saved document successfully to:', outPath);
    try {
        fs.writeFileSync(desktopPath, buffer);
        console.log('Copied document successfully to Desktop:', desktopPath);
    } catch (e) {
        console.warn('Could not copy to Desktop:', e.message);
    }
    console.log('File size:', (buffer.length / 1024 / 1024).toFixed(2), 'MB');
}).catch(err => {
    console.error('Error generating document:', err);
});
