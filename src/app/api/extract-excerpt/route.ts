import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { requireAuth } from "@/lib/api-guard";

export async function POST(request: NextRequest) {
  const denied = await requireAuth();
  if (denied) return denied;

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Anthropic API key not configured" }, { status: 500 });
  }

  let body: { abstract: string; context: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { abstract, context } = body;
  if (!abstract) return NextResponse.json({ error: "abstract is required" }, { status: 400 });

  try {
    const client = new Anthropic({ apiKey });
    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 300,
      messages: [
        {
          role: "user",
          content: `Here is a scientific abstract:

"${abstract}"

The context is: "${context}"

Extract the 1–3 sentences from the abstract that are MOST directly relevant to this context. Copy the sentences verbatim. Return only the extracted sentences, no explanation.`,
        },
      ],
    });

    const content = message.content[0];
    const excerpt = content.type === "text" ? content.text.trim() : "";
    return NextResponse.json({ excerpt });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}
