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

function parseBoldRuns(text: string): TextRun[] {
  const runs: TextRun[] = [];
  const boldRegex = /\*\*(.+?)\*\*/g;
  let lastIndex = 0;
  let match;
  while ((match = boldRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      runs.push(new TextRun(text.slice(lastIndex, match.index)));
    }
    runs.push(new TextRun({ text: match[1], bold: true }));
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    runs.push(new TextRun(text.slice(lastIndex)));
  }
  return runs.length > 0 ? runs : [new TextRun(text)];
}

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

    // Bullet points
    const bulletMatch = trimmed.match(/^(\s*)[-*]\s+(.+)/);
    if (bulletMatch) {
      const indent = Math.floor(bulletMatch[1].length / 2);
      paragraphs.push(
        new Paragraph({
          children: parseBoldRuns(bulletMatch[2]),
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
          children: parseBoldRuns(numMatch[2]),
          numbering: { reference: "default-numbering", level: 0 },
        })
      );
      continue;
    }

    paragraphs.push(
      new Paragraph({ children: parseBoldRuns(trimmed) })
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

    // Bullet points
    const bulletMatch = trimmed.match(/^(\s*)[-*]\s+(.+)/);
    if (bulletMatch) {
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      const indent = Math.min(Math.floor(bulletMatch[1].length / 2), 3);
      const indentPx = margin + 4 + indent * 4;
      const cleanBullet = bulletMatch[2].replace(/\*\*(.+?)\*\*/g, "$1");
      const wrapped = pdf.splitTextToSize(cleanBullet, maxWidth - (indentPx - margin) - 4);
      for (let wi = 0; wi < wrapped.length; wi++) {
        if (y > 270) { pdf.addPage(); y = margin; }
        if (wi === 0) {
          pdf.text("\u2022", indentPx - 3, y);
        }
        pdf.text(wrapped[wi], indentPx + 1, y);
        y += 5;
      }
      continue;
    }

    // Numbered list
    const numMatch = trimmed.match(/^(\s*)(\d+)\.\s+(.+)/);
    if (numMatch) {
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      const indentPx = margin + 4;
      const cleanNum = numMatch[3].replace(/\*\*(.+?)\*\*/g, "$1");
      const wrapped = pdf.splitTextToSize(cleanNum, maxWidth - 10);
      for (let wi = 0; wi < wrapped.length; wi++) {
        if (y > 270) { pdf.addPage(); y = margin; }
        if (wi === 0) {
          pdf.text(`${numMatch[2]}.`, indentPx - 3, y);
        }
        pdf.text(wrapped[wi], indentPx + 4, y);
        y += 5;
      }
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

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text);
}
