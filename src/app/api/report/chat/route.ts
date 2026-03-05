import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { requireAuth } from "@/lib/api-guard";

interface ReportChatRequest {
  reportMarkdown: string;
  instruction: string;
  messages: { role: "user" | "assistant"; content: string }[];
}

const SYSTEM_PROMPT = `You are a lab report editor. The user will give you a lab report in markdown and ask you to modify it.

Rules:
- Return the FULL updated markdown with the requested change applied. Do not omit sections.
- After the markdown, on a new line write exactly \`---CONFIRMATION---\` followed by a 1-sentence summary of what you changed.
- Preserve all existing formatting (headings, tables, lists, bold, etc.) unless the user asks you to change formatting.
- Only modify the parts the user asked about. Leave everything else unchanged.
- If the user asks to add a section, place it in a logical position within the document.
- Do not add commentary outside the markdown and confirmation line.
- Keep all generated text short — one sentence per point. Use bullet points, not paragraphs.`;

export async function POST(request: NextRequest) {
  const denied = await requireAuth({ rateLimit: 15, rateWindow: 60_000 });
  if (denied) return denied;

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Anthropic API key not configured" }, { status: 500 });
  }

  let body: ReportChatRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { reportMarkdown, instruction, messages } = body;

  if (!reportMarkdown || !instruction) {
    return NextResponse.json({ error: "reportMarkdown and instruction are required" }, { status: 400 });
  }

  // Build message history
  const anthropicMessages: Anthropic.MessageParam[] = [
    ...(messages || []).map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
    {
      role: "user",
      content: `Here is the current report:\n\n${reportMarkdown}\n\n---\n\nPlease apply this change: ${instruction}`,
    },
  ];

  const client = new Anthropic({ apiKey });

  const stream = client.messages.stream({
    model: "claude-sonnet-4-20250514",
    max_tokens: 8192,
    system: SYSTEM_PROMPT,
    messages: anthropicMessages,
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      try {
        stream.on("text", (chunk) => {
          controller.enqueue(encoder.encode(chunk));
        });
        await stream.finalMessage();
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
