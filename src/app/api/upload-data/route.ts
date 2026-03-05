import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-guard";
import type { DataFile } from "@/types/diagnosis";

const MAX_FILE_SIZE = 20 * 1024 * 1024;

const IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "image/gif",
]);

function isImage(mimeType: string): boolean {
  return IMAGE_TYPES.has(mimeType) || mimeType.startsWith("image/");
}

async function parseFile(file: File): Promise<DataFile> {
  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";

  // Images: return as base64 data URL for Claude vision
  if (isImage(file.type) || ["jpg", "jpeg", "png", "webp", "heic", "heif", "gif"].includes(ext)) {
    const mime = file.type || "image/jpeg";
    const base64 = buffer.toString("base64");
    return {
      name: file.name,
      type: "image",
      content: `data:${mime};base64,${base64}`,
      mimeType: mime,
    };
  }

  // CSV: return as text
  if (ext === "csv" || file.type === "text/csv") {
    return {
      name: file.name,
      type: "table",
      content: buffer.toString("utf-8"),
    };
  }

  // XLSX/XLS: extract to CSV text
  if (["xlsx", "xls"].includes(ext) || file.type.includes("spreadsheet") || file.type.includes("excel")) {
    const XLSX = await import("xlsx");
    const workbook = XLSX.read(buffer, { type: "buffer" });
    const texts: string[] = [];
    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];
      const csv = XLSX.utils.sheet_to_csv(sheet);
      texts.push(`--- Sheet: ${sheetName} ---\n${csv}`);
    }
    return {
      name: file.name,
      type: "table",
      content: texts.join("\n\n"),
    };
  }

  // PDF: extract text
  if (ext === "pdf" || file.type === "application/pdf") {
    const pdf = (await import("pdf-parse")).default;
    const data = await pdf(buffer);
    return {
      name: file.name,
      type: "text",
      content: data.text.trim(),
    };
  }

  // Plain text fallback
  return {
    name: file.name,
    type: "text",
    content: buffer.toString("utf-8"),
  };
}

export async function POST(request: Request) {
  const denied = await requireAuth({ rateLimit: 20, rateWindow: 60_000 });
  if (denied) return denied;

  try {
    const formData = await request.formData();
    const files = formData.getAll("files") as File[];

    if (!files.length) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    const parsed: DataFile[] = [];
    for (const file of files) {
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: `File ${file.name} exceeds 20MB limit` },
          { status: 413 }
        );
      }
      parsed.push(await parseFile(file));
    }

    return NextResponse.json({ success: true, files: parsed });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[upload-data] Error:", message);
    return NextResponse.json({ error: `Failed to parse files: ${message}` }, { status: 500 });
  }
}
