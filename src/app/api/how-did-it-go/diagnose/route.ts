import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { requireAuth } from "@/lib/api-guard";
import type { DataFile } from "@/types/diagnosis";

interface DiagnoseRequest {
  protocolText: string;
  experimentSummary: string;
  dataFiles: DataFile[];
}

const SYSTEM_PROMPT = `You are a senior laboratory researcher and troubleshooting expert. A researcher has run a protocol, collected data, and needs help figuring out what went wrong (or confirming things went right).

You will receive:
1. The protocol they followed
2. Their experiment summary (what they did, what happened)
3. Their raw data (tables, text, and/or images like gel photos, qPCR curves, plate reader output)

Analyze everything carefully. Look at the data closely — check band patterns, Ct values, absorbance readings, cell counts, yields, etc. Cross-reference what you see against what the protocol should produce.

Output EXACTLY five JSON objects, each on its own line (NDJSON). No text before, between, or after. No code fences.

Line 1 — data interpretation:
{"type":"dataInterpretation","data":[{"file":"<filename>","summary":"<what this data shows>","concerns":["<specific concern from the data>"]}]}

Line 2 — diagnosed problems:
{"type":"diagnosedProblems","data":[{"title":"<short title>","evidence":"<what in the data/summary points to this>","likelyCause":"<most likely cause>","severity":"high|medium|low","relatedProtocolStep":<int|null>}]}

Line 3 — possible solutions:
{"type":"possibleSolutions","data":[{"problem":"<matches a diagnosed problem title>","solutions":["<actionable fix>"],"protocolChanges":"<specific protocol text change, or null>"}]}

Line 4 — updated protocol with fixes:
{"type":"updatedProtocol","data":"<full markdown protocol with all fixes incorporated, use \\n for newlines>"}

Line 5 — follow-up questions to ask the researcher:
{"type":"followUpQuestions","data":["<probing question about their technique, reagents, equipment, or observations>"]}

Guidelines:
- Be specific about what you see in the data. Reference actual values, bands, patterns.
- For images (gels, blots, plates): describe what you observe — band sizes, intensities, unexpected bands, smearing, no signal, etc.
- severity: "high" = experiment failed or gave wrong results; "medium" = reduced quality/yield; "low" = minor issue
- Follow-up questions should be things a senior researcher would ask to narrow down the problem — e.g. "How old is your enzyme stock?", "Did you see bubbles during loading?", "What was the actual room temperature?"
- Generate 3-5 follow-up questions that demonstrate real debugging skill
- If the data actually looks good, say so! Not every experiment fails.`;

export async function POST(request: NextRequest) {
  const denied = await requireAuth({ rateLimit: 10, rateWindow: 60_000 });
  if (denied) return denied;

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Anthropic API key not configured" }, { status: 500 });
  }

  let body: DiagnoseRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { protocolText, experimentSummary, dataFiles } = body;

  if (!protocolText?.trim()) {
    return NextResponse.json({ error: "Protocol text is required" }, { status: 400 });
  }
  // experimentSummary is optional — user might just drop data and protocol

  // Build message content with text and images
  const contentParts: Anthropic.ContentBlockParam[] = [];

  // Protocol and summary as text
  contentParts.push({
    type: "text",
    text: `## Protocol Used\n${protocolText}\n\n## Experiment Summary\n${experimentSummary || "No summary provided — please analyze the protocol and any attached data."}`,
  });

  // Add data files
  if (dataFiles?.length > 0) {
    const textData: string[] = [];

    for (const df of dataFiles) {
      if (df.type === "image" && df.content.startsWith("data:")) {
        // Extract base64 from data URL for Claude vision
        const match = df.content.match(/^data:([^;]+);base64,(.+)$/);
        if (match) {
          const mediaType = match[1] as "image/jpeg" | "image/png" | "image/webp" | "image/gif";
          contentParts.push({
            type: "text",
            text: `\n## Data File: ${df.name}`,
          });
          contentParts.push({
            type: "image",
            source: { type: "base64", media_type: mediaType, data: match[2] },
          });
        }
      } else {
        // Text/table data
        textData.push(`## Data File: ${df.name}\n\`\`\`\n${df.content.slice(0, 10000)}\n\`\`\``);
      }
    }

    if (textData.length > 0) {
      contentParts.push({ type: "text", text: textData.join("\n\n") });
    }
  }

  contentParts.push({
    type: "text",
    text: "\nAnalyze the protocol, experiment summary, and all data provided. Diagnose any problems and suggest fixes.",
  });

  const client = new Anthropic({ apiKey });

  const stream = client.messages.stream({
    model: "claude-opus-4-6",
    max_tokens: 8192,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: contentParts }],
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      try {
        let buffer = "";
        stream.on("text", (chunk) => {
          buffer += chunk;
          const lines = buffer.split("\n");
          buffer = lines.pop()!;
          for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed) controller.enqueue(encoder.encode(trimmed + "\n"));
          }
        });
        await stream.finalMessage();
        if (buffer.trim()) {
          controller.enqueue(encoder.encode(buffer.trim() + "\n"));
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "application/x-ndjson",
      "Cache-Control": "no-cache",
    },
  });
}
