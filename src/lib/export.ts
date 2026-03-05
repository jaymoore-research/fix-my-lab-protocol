import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
} from "docx";
import { saveAs } from "file-saver";
import { jsPDF } from "jspdf";

function parseMarkdownToDocxParagraphs(markdown: string): Paragraph[] {
  const lines = markdown.split("\n");
  const paragraphs: Paragraph[] = [];

  for (const line of lines) {
    const trimmed = line.trimEnd();

    if (trimmed === "") {
      paragraphs.push(new Paragraph({ text: "" }));
      continue;
    }

    // Headings
    const h1 = trimmed.match(/^# (.+)/);
    if (h1) {
      paragraphs.push(
        new Paragraph({ text: h1[1], heading: HeadingLevel.HEADING_1 })
      );
      continue;
    }
    const h2 = trimmed.match(/^## (.+)/);
    if (h2) {
      paragraphs.push(
        new Paragraph({ text: h2[1], heading: HeadingLevel.HEADING_2 })
      );
      continue;
    }
    const h3 = trimmed.match(/^### (.+)/);
    if (h3) {
      paragraphs.push(
        new Paragraph({ text: h3[1], heading: HeadingLevel.HEADING_3 })
      );
      continue;
    }

    // Bold text segments
    const runs: TextRun[] = [];
    const boldRegex = /\*\*(.+?)\*\*/g;
    let lastIndex = 0;
    let match;
    while ((match = boldRegex.exec(trimmed)) !== null) {
      if (match.index > lastIndex) {
        runs.push(new TextRun(trimmed.slice(lastIndex, match.index)));
      }
      runs.push(new TextRun({ text: match[1], bold: true }));
      lastIndex = match.index + match[0].length;
    }
    if (lastIndex < trimmed.length) {
      runs.push(new TextRun(trimmed.slice(lastIndex)));
    }

    // Bullet points
    const bulletMatch = trimmed.match(/^(\s*)[-*]\s+(.+)/);
    if (bulletMatch) {
      const indent = Math.floor(bulletMatch[1].length / 2);
      paragraphs.push(
        new Paragraph({
          children: runs.length > 0 ? runs : [new TextRun(bulletMatch[2])],
          bullet: { level: indent },
        })
      );
      continue;
    }

    // Numbered list
    const numMatch = trimmed.match(/^(\s*)\d+\.\s+(.+)/);
    if (numMatch) {
      paragraphs.push(
        new Paragraph({
          children: runs.length > 0 ? runs : [new TextRun(numMatch[2])],
          numbering: { reference: "default-numbering", level: 0 },
        })
      );
      continue;
    }

    paragraphs.push(
      new Paragraph({ children: runs.length > 0 ? runs : [new TextRun(trimmed)] })
    );
  }

  return paragraphs;
}

export async function exportToDocx(markdown: string, title: string) {
  const paragraphs = parseMarkdownToDocxParagraphs(markdown);

  const doc = new Document({
    numbering: {
      config: [
        {
          reference: "default-numbering",
          levels: [
            {
              level: 0,
              format: "decimal" as const,
              text: "%1.",
              alignment: AlignmentType.START,
            },
          ],
        },
      ],
    },
    sections: [
      {
        children: paragraphs,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const safeName = title.replace(/[^a-zA-Z0-9-_ ]/g, "").slice(0, 60);
  saveAs(blob, `${safeName || "Improved Protocol"}.docx`);
}

export function exportToPdf(markdown: string, title: string) {
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const margin = 20;
  const maxWidth = pageWidth - margin * 2;
  let y = margin;

  const lines = markdown.split("\n");

  for (const line of lines) {
    const trimmed = line.trimEnd();

    // Check page break
    if (y > 270) {
      pdf.addPage();
      y = margin;
    }

    if (trimmed === "") {
      y += 4;
      continue;
    }

    // Headings
    const h1 = trimmed.match(/^# (.+)/);
    if (h1) {
      pdf.setFontSize(18);
      pdf.setFont("helvetica", "bold");
      pdf.text(h1[1], margin, y);
      y += 10;
      continue;
    }
    const h2 = trimmed.match(/^## (.+)/);
    if (h2) {
      pdf.setFontSize(14);
      pdf.setFont("helvetica", "bold");
      pdf.text(h2[1], margin, y);
      y += 8;
      continue;
    }
    const h3 = trimmed.match(/^### (.+)/);
    if (h3) {
      pdf.setFontSize(12);
      pdf.setFont("helvetica", "bold");
      pdf.text(h3[1], margin, y);
      y += 7;
      continue;
    }

    // Normal text (strip markdown bold markers for PDF)
    pdf.setFontSize(10);
    pdf.setFont("helvetica", "normal");
    const cleanText = trimmed.replace(/\*\*(.+?)\*\*/g, "$1");
    const wrapped = pdf.splitTextToSize(cleanText, maxWidth);
    for (const wline of wrapped) {
      if (y > 270) {
        pdf.addPage();
        y = margin;
      }
      pdf.text(wline, margin, y);
      y += 5;
    }
  }

  const safeName = title.replace(/[^a-zA-Z0-9-_ ]/g, "").slice(0, 60);
  pdf.save(`${safeName || "Improved Protocol"}.pdf`);
}

export async function exportDiagnosisReport({
  protocolTitle,
  experimentSummary,
  dataInterpretations,
  diagnosedProblems,
  possibleSolutions,
  updatedProtocol,
}: {
  protocolTitle?: string;
  experimentSummary?: string;
  dataInterpretations?: { file: string; summary: string; concerns: string[] }[];
  diagnosedProblems?: { title: string; evidence: string; likelyCause: string; severity: string; relatedProtocolStep: number | null }[];
  possibleSolutions?: { problem: string; solutions: string[]; protocolChanges: string | null }[];
  updatedProtocol?: string;
}) {
  const title = protocolTitle || "Experiment Report";
  const children: Paragraph[] = [];

  // Title
  children.push(
    new Paragraph({
      text: `Experiment Report: ${title}`,
      heading: HeadingLevel.TITLE,
      spacing: { after: 200 },
    })
  );

  // Generated date
  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: `Generated: ${new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}`, italics: true, color: "666666" }),
      ],
      spacing: { after: 300 },
    })
  );

  // What happened
  if (experimentSummary) {
    children.push(new Paragraph({ text: "Summary of what happened", heading: HeadingLevel.HEADING_1, spacing: { before: 400, after: 200 } }));
    children.push(new Paragraph({ text: experimentSummary, spacing: { after: 200 } }));
  }

  // Data Review
  if (dataInterpretations && dataInterpretations.length > 0) {
    children.push(new Paragraph({ text: "Data Review", heading: HeadingLevel.HEADING_1, spacing: { before: 400, after: 200 } }));
    for (const di of dataInterpretations) {
      children.push(new Paragraph({ children: [new TextRun({ text: di.file, bold: true })], spacing: { before: 200 } }));
      children.push(new Paragraph({ text: di.summary, spacing: { after: 100 } }));
      if (di.concerns.length > 0) {
        children.push(new Paragraph({ children: [new TextRun({ text: "Concerns:", bold: true })], spacing: { before: 100 } }));
        for (const c of di.concerns) {
          children.push(new Paragraph({ text: c, bullet: { level: 0 } }));
        }
      }
    }
  }

  // Evaluation (problems)
  if (diagnosedProblems && diagnosedProblems.length > 0) {
    children.push(new Paragraph({ text: "Evaluation", heading: HeadingLevel.HEADING_1, spacing: { before: 400, after: 200 } }));
    for (const prob of diagnosedProblems) {
      const severityLabel = prob.severity.charAt(0).toUpperCase() + prob.severity.slice(1);
      children.push(new Paragraph({
        children: [
          new TextRun({ text: `[${severityLabel}] `, bold: true, color: prob.severity === "high" ? "CC0000" : prob.severity === "medium" ? "CC8800" : "0066CC" }),
          new TextRun({ text: prob.title, bold: true }),
          ...(prob.relatedProtocolStep ? [new TextRun({ text: ` (Step ${prob.relatedProtocolStep})`, color: "888888" })] : []),
        ],
        spacing: { before: 200 },
      }));
      children.push(new Paragraph({
        children: [new TextRun({ text: "Evidence: ", bold: true }), new TextRun(prob.evidence)],
        spacing: { after: 50 },
      }));
      children.push(new Paragraph({
        children: [new TextRun({ text: "Likely cause: ", bold: true }), new TextRun(prob.likelyCause)],
        spacing: { after: 150 },
      }));
    }
  }

  // Solutions
  if (possibleSolutions && possibleSolutions.length > 0) {
    children.push(new Paragraph({ text: "Solutions", heading: HeadingLevel.HEADING_1, spacing: { before: 400, after: 200 } }));
    for (const sol of possibleSolutions) {
      children.push(new Paragraph({ children: [new TextRun({ text: sol.problem, bold: true })], spacing: { before: 200 } }));
      for (const s of sol.solutions) {
        children.push(new Paragraph({ text: s, bullet: { level: 0 } }));
      }
      if (sol.protocolChanges) {
        children.push(new Paragraph({
          children: [new TextRun({ text: "Protocol change: ", bold: true, italics: true }), new TextRun({ text: sol.protocolChanges, italics: true })],
          spacing: { before: 100, after: 100 },
        }));
      }
    }
  }

  // Updated Protocol
  if (updatedProtocol) {
    children.push(new Paragraph({ text: "Updated Protocol", heading: HeadingLevel.HEADING_1, spacing: { before: 400, after: 200 } }));
    children.push(...parseMarkdownToDocxParagraphs(updatedProtocol));
  }

  const doc = new Document({
    numbering: {
      config: [
        {
          reference: "default-numbering",
          levels: [
            { level: 0, format: "decimal" as const, text: "%1.", alignment: AlignmentType.START },
          ],
        },
      ],
    },
    sections: [{ children }],
  });

  const blob = await Packer.toBlob(doc);
  const safeName = title.replace(/[^a-zA-Z0-9-_ ]/g, "").slice(0, 60);
  saveAs(blob, `${safeName} - Experiment Report.docx`);
}

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text);
}
