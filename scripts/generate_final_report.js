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
    Header,
    Footer,
    PageNumber,
    NumberFormat,
    LineRuleType,
    PageBreak,
    ShadingType,
    UnderlineType
} = require('docx');

// Paths
const assetsDir = path.join(__dirname, '../report_assets');
const logoPath = path.join(assetsDir, 'image1.jpeg');
const tablesData = JSON.parse(fs.readFileSync(path.join(assetsDir, 'tables.json'), 'utf8').replace(/^\uFEFF/, ''));
const elementsData = JSON.parse(fs.readFileSync(path.join(assetsDir, 'document_elements.json'), 'utf8').replace(/^\uFEFF/, ''));

// Map of figures to image files
const figureImages = {
    'Figure 4.1': path.join(assetsDir, 'image2.png'),
    'Figure 4.2': path.join(assetsDir, 'image3.png'),
    'Figure 4.3': path.join(assetsDir, 'image4.png'),
    'Figure 4.4': path.join(assetsDir, 'image5.png'),
    'Figure 5.1': path.join(assetsDir, 'image6.png'),
    'Figure 5.2': path.join(assetsDir, 'image7.png'),
    'Figure 7.1': path.join(assetsDir, 'image8.png'),
    'Figure 8.1': path.join(assetsDir, 'image9.png'),
    'Figure 8.2': path.join(assetsDir, 'image10.png'),
    'Figure 8.3': path.join(assetsDir, 'image11.png'),
    'Figure 8.4': path.join(assetsDir, 'image12.png'),
    'Figure 8.5': path.join(assetsDir, 'image13.png'),
    'Figure 8.6': path.join(assetsDir, 'image14.png')
};

// Aspect ratio scaled dimensions for 500px width
const imageDimensions = {
    'image1.jpeg': { w: 120, h: 117 },
    'image2.png': { w: 500, h: 298 },
    'image3.png': { w: 500, h: 247 },
    'image4.png': { w: 500, h: 272 },
    'image5.png': { w: 500, h: 298 },
    'image6.png': { w: 500, h: 223 },
    'image7.png': { w: 500, h: 280 },
    'image8.png': { w: 500, h: 222 },
    'image9.png': { w: 500, h: 213 },
    'image10.png': { w: 500, h: 183 },
    'image11.png': { w: 500, h: 195 },
    'image12.png': { w: 500, h: 202 },
    'image13.png': { w: 500, h: 245 },
    'image14.png': { w: 500, h: 292 }
};

// Formatting helpers adhering strictly to the Template
const FONT = 'Times New Roman';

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
        spacing: { before: 240, after: 240, line: 360, lineRule: LineRuleType.AUTO },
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
                size: 20, // 10pt Bold per template
                bold: true,
                color: '334155'
            })
        ]
    });
}

function imageParagraph(imgRelPath, baseName) {
    const fullPath = path.isAbsolute(imgRelPath) ? imgRelPath : path.join(assetsDir, imgRelPath);
    if (!fs.existsSync(fullPath)) {
        console.warn('Image not found:', fullPath);
        return emptyLine();
    }
    const dim = imageDimensions[baseName] || { w: 500, h: 280 };
    const imgData = fs.readFileSync(fullPath);
    return new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 140, after: 100 },
        children: [
            new ImageRun({
                data: imgData,
                transformation: { width: dim.w, height: dim.h }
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
            size: 19, // ~9.5pt
            color: '0F172A'
        }));
        if (idx < codeLines.length - 1) {
            textRuns.push(new TextRun({ text: '\n', font: 'Consolas', size: 19 }));
        }
    });

    const borderStyle = {
        style: BorderStyle.SINGLE,
        size: 4,
        color: 'CBD5E1'
    };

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

    const borderStyle = {
        style: BorderStyle.SINGLE,
        size: 4,
        color: 'CBD5E1'
    };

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

console.log('Helpers defined successfully.');
