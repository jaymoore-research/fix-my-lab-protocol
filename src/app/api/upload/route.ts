import { NextResponse } from 'next/server';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const SUPPORTED_TYPES: Record<string, string> = {
  'application/pdf': 'pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
  'application/vnd.ms-excel': 'xls',
  'text/plain': 'txt',
};

// Convert mammoth HTML output to structured plain text preserving list items
function htmlToStructuredText(html: string): string {
  // Replace block-level list items with newline + marker before stripping tags
  let text = html
    // Ordered list items: prepend numbering hint (mammoth uses <li> inside <ol>)
    .replace(/<ol[^>]*>([\s\S]*?)<\/ol>/gi, (_, inner) => {
      let i = 1;
      return inner.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_m: string, content: string) => {
        const clean = content.replace(/<[^>]+>/g, '').trim();
        return `\n${i++}. ${clean}`;
      }) + '\n';
    })
    // Unordered list items
    .replace(/<ul[^>]*>([\s\S]*?)<\/ul>/gi, (_, inner) =>
      inner.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_m: string, content: string) => {
        const clean = content.replace(/<[^>]+>/g, '').trim();
        return `\n- ${clean}`;
      }) + '\n'
    )
    // Paragraphs and headings become newlines
    .replace(/<\/(p|h[1-6]|div|tr)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    // Strip remaining tags
    .replace(/<[^>]+>/g, '')
    // Decode basic HTML entities
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"');

  return normalizeProtocolText(text);
}

// Clean up extracted text: normalise whitespace while preserving list structure
function normalizeProtocolText(text: string): string {
  const lines = text.split('\n');
  const out: string[] = [];
  let blankCount = 0;

  for (const raw of lines) {
    const line = raw.replace(/\r$/, '');

    if (line.trim() === '') {
      blankCount++;
      // Allow at most one consecutive blank line
      if (blankCount <= 1) out.push('');
      continue;
    }
    blankCount = 0;

    // Normalise common bullet characters to '-'
    const normalised = line.replace(/^(\s*)([•·▪▸►‣⁃∙◦]\s*)/, '$1- ');
    out.push(normalised);
  }

  return out.join('\n').trim();
}

async function extractText(buffer: Buffer, fileType: string): Promise<string> {
  switch (fileType) {
    case 'pdf': {
      const pdf = (await import('pdf-parse')).default;
      const data = await pdf(buffer);
      return normalizeProtocolText(data.text);
    }
    case 'docx': {
      const mammoth = await import('mammoth');
      // Use HTML conversion to preserve list structure
      const result = await mammoth.convertToHtml({ buffer });
      return htmlToStructuredText(result.value);
    }
    case 'xlsx':
    case 'xls': {
      const XLSX = await import('xlsx');
      const workbook = XLSX.read(buffer, { type: 'buffer' });
      const texts: string[] = [];
      for (const sheetName of workbook.SheetNames) {
        const sheet = workbook.Sheets[sheetName];
        const csv = XLSX.utils.sheet_to_csv(sheet);
        texts.push(`--- Sheet: ${sheetName} ---\n${csv}`);
      }
      return texts.join('\n\n');
    }
    case 'txt': {
      return normalizeProtocolText(buffer.toString('utf-8'));
    }
    default:
      throw new Error(`Unsupported file type: ${fileType}`);
  }
}

function getFileTypeFromBlob(name: string, mimeType: string): string | null {
  if (mimeType && SUPPORTED_TYPES[mimeType]) {
    return SUPPORTED_TYPES[mimeType];
  }
  const ext = name.split('.').pop()?.toLowerCase();
  if (ext && ['pdf', 'docx', 'xlsx', 'xls', 'txt'].includes(ext)) {
    return ext;
  }
  return null;
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || typeof (file as Blob).arrayBuffer !== 'function') {
      return NextResponse.json(
        { success: false, error: 'No file provided' },
        { status: 400 }
      );
    }

    const blob = file as Blob;
    const name = typeof file === 'object' && file !== null && 'name' in file ? (file as File).name : 'unknown';
    const size = blob.size;
    const type = blob.type;

    if (size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, error: 'File size exceeds 10MB limit' },
        { status: 400 }
      );
    }

    const fileType = getFileTypeFromBlob(name, type);
    if (!fileType) {
      return NextResponse.json(
        { success: false, error: 'Unsupported file type. Supported formats: PDF, DOCX, XLSX, XLS, TXT' },
        { status: 400 }
      );
    }

    const arrayBuffer = await blob.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const text = await extractText(buffer, fileType);

    if (!text || text.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'No text could be extracted from the file. The file may be empty or contain only images.' },
        { status: 422 }
      );
    }

    return NextResponse.json({
      success: true,
      text,
      filename: name,
      fileType,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Upload parsing error:', message);
    return NextResponse.json(
      { success: false, error: `Failed to parse file: ${message}` },
      { status: 500 }
    );
  }
}
