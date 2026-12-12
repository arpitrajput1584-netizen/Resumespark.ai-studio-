import type { ImprovedResume } from '../types/resume.ts';

function sanitizePdfText(input: string): string {
  return input
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '*')
    .replace(/[^\x20-\x7E]/g, ' ');
}

function escapePdfString(text: string): string {
  return sanitizePdfText(text)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars: number): string[] {
  const words = sanitizePdfText(text).trim().split(/\s+/);
  if (words.length === 0 || (words.length === 1 && words[0] === '')) return [];
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function downloadResumePdf(resume: ImprovedResume): void {
  const pageWidth = 612; // US Letter width in pt
  const pageHeight = 792; // US Letter height in pt
  const marginX = 52;
  const topY = 742;
  const bottomY = 54;

  const pages: string[][] = [[]];
  let currentY = topY;

  const currentPage = () => pages[pages.length - 1];

  const ensureSpace = (neededHeight: number) => {
    if (currentY - neededHeight < bottomY) {
      pages.push([]);
      currentY = topY;
    }
  };

  const addText = (
    text: string,
    x: number,
    y: number,
    font: 'F1' | 'F2',
    size: number,
    rgb: [number, number, number] = [0.06, 0.09, 0.16],
  ) => {
    currentPage().push(
      `BT /${font} ${size} Tf ${rgb[0]} ${rgb[1]} ${rgb[2]} rg 1 0 0 1 ${x} ${y} Tm (${escapePdfString(text)}) Tj ET`,
    );
  };

  const addRule = (y: number, rgb: [number, number, number] = [0.8, 0.84, 0.9]) => {
    currentPage().push(
      `q ${rgb[0]} ${rgb[1]} ${rgb[2]} RG 0.75 w ${marginX} ${y} m ${pageWidth - marginX} ${y} l S Q`,
    );
  };

  // Header
  addText(resume.fullName || 'Candidate Name', marginX, currentY, 'F2', 19, [0.04, 0.12, 0.23]);
  currentY -= 18;

  if (resume.targetJobTitle) {
    addText(resume.targetJobTitle, marginX, currentY, 'F2', 11, [0.11, 0.25, 0.69]);
    currentY -= 15;
  }

  if (resume.contactInfo) {
    for (const line of wrapText(resume.contactInfo, 92)) {
      addText(line, marginX, currentY, 'F1', 9.5, [0.28, 0.33, 0.41]);
      currentY -= 13;
    }
  }

  currentY -= 4;
  addRule(currentY, [0.04, 0.12, 0.23]);
  currentY -= 18;

  const addSectionHeading = (title: string) => {
    ensureSpace(34);
    addText(title.toUpperCase(), marginX, currentY, 'F2', 10, [0.04, 0.12, 0.23]);
    currentY -= 5;
    addRule(currentY, [0.82, 0.86, 0.92]);
    currentY -= 15;
  };

  // Summary
  if (resume.summary.trim()) {
    addSectionHeading('Professional Summary');
    for (const line of wrapText(resume.summary, 90)) {
      ensureSpace(15);
      addText(line, marginX, currentY, 'F1', 10, [0.12, 0.16, 0.23]);
      currentY -= 14;
    }
    currentY -= 8;
  }

  // Work Experience
  if (resume.workHistory.length > 0) {
    addSectionHeading('Work Experience');
    for (const job of resume.workHistory) {
      ensureSpace(38);
      const roleLine = [job.role, job.company].filter(Boolean).join(' - ');
      addText(roleLine, marginX, currentY, 'F2', 10.5, [0.06, 0.09, 0.16]);
      if (job.dates) {
        const approxWidth = sanitizePdfText(job.dates).length * 5.2;
        addText(job.dates, Math.max(marginX + 260, pageWidth - marginX - approxWidth), currentY, 'F1', 9.5, [0.35, 0.4, 0.48]);
      }
      currentY -= 14;

      for (const bullet of job.bullets) {
        const wrapped = wrapText(bullet, 84);
        wrapped.forEach((line, idx) => {
          ensureSpace(14);
          if (idx === 0) {
            addText('-', marginX + 6, currentY, 'F2', 10, [0.11, 0.25, 0.69]);
          }
          addText(line, marginX + 18, currentY, 'F1', 10, [0.12, 0.16, 0.23]);
          currentY -= 13.5;
        });
      }
      currentY -= 7;
    }
  }

  // Education
  if (resume.education.length > 0) {
    addSectionHeading('Education');
    for (const edu of resume.education) {
      ensureSpace(28);
      const eduLine = [edu.degree, edu.school].filter(Boolean).join(' - ');
      addText(eduLine, marginX, currentY, 'F2', 10, [0.06, 0.09, 0.16]);
      if (edu.dates) {
        const approxWidth = sanitizePdfText(edu.dates).length * 5.2;
        addText(edu.dates, Math.max(marginX + 260, pageWidth - marginX - approxWidth), currentY, 'F1', 9.5, [0.35, 0.4, 0.48]);
      }
      currentY -= 14;
      if (edu.details) {
        for (const line of wrapText(edu.details, 88)) {
          ensureSpace(14);
          addText(line, marginX, currentY, 'F1', 9.5, [0.28, 0.33, 0.41]);
          currentY -= 13;
        }
      }
      currentY -= 4;
    }
    currentY -= 4;
  }

  // Skills
  if (resume.skills.length > 0) {
    addSectionHeading('Skills');
    const skillsLine = resume.skills.join('  |  ');
    for (const line of wrapText(skillsLine, 90)) {
      ensureSpace(14);
      addText(line, marginX, currentY, 'F1', 10, [0.12, 0.16, 0.23]);
      currentY -= 14;
    }
  }

  // Assemble PDF 1.4 objects
  const objects: string[] = [];
  const addObject = (body: string) => {
    objects.push(body);
    return objects.length;
  };

  const fontRegularId = addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  const fontBoldId = addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');

  const pageIds: number[] = [];
  const pagesObjIdPlaceholder = addObject(''); // will fill after page IDs are known

  for (const pageOps of pages) {
    const streamContent = pageOps.join('\n');
    const contentId = addObject(
      `<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream`,
    );
    const pageId = addObject(
      `<< /Type /Page /Parent ${pagesObjIdPlaceholder} 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>`,
    );
    pageIds.push(pageId);
  }

  objects[pagesObjIdPlaceholder - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;
  const catalogId = addObject(`<< /Type /Catalog /Pages ${pagesObjIdPlaceholder} 0 R >>`);

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const safeName = (resume.fullName || 'Resume').replace(/[^a-zA-Z0-9_-]+/g, '_');
  const link = document.createElement('a');
  link.href = url;
  link.download = `${safeName}_ResumeSpark.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
