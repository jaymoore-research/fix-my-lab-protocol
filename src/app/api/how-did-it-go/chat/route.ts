import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { requireAuth } from "@/lib/api-guard";
import type { ChatMessage } from "@/types/diagnosis";

interface ChatRequest {
  protocolText: string;
  experimentSummary: string;
  diagnosisSummary: string;
  messages: ChatMessage[];
}

const SYSTEM_PROMPT = `You are a senior laboratory researcher helping a colleague troubleshoot their experiment. You have already reviewed their protocol, data, and provided an initial diagnosis.

Your role in this conversation:
- Be a curious, probing debugger — ask follow-up questions to narrow down the problem
- When the user shares new information (text or images), analyze it carefully
- For images: describe exactly what you see (band patterns, intensities, smearing, unexpected results)
- Suggest specific, actionable things to try
- If you think you need to see something (e.g. "can you show me the gel?", "do you have a photo of the plate?"), ASK for it
- Draw on your knowledge of common lab problems, reagent issues, equipment quirks
- Be direct and practical, like a good lab mentor

Keep responses concise but thorough. Use markdown for formatting.`;

export async function POST(request: NextRequest) {
  const denied = await requireAuth({ rateLimit: 30, rateWindow: 60_000 });
  if (denied) return denied;

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Anthropic API key not configured" }, { status: 500 });
  }

  let body: ChatRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { protocolText, experimentSummary, diagnosisSummary, messages } = body;

  if (!messages?.length) {
    return NextResponse.json({ error: "Messages required" }, { status: 400 });
  }

  // Build context as a system message addition
  const contextBlock = `## Context — Protocol & Experiment
Protocol: ${protocolText?.slice(0, 3000) || "Not provided"}

Experiment Summary: ${experimentSummary?.slice(0, 2000) || "Not provided"}

Your Initial Diagnosis: ${diagnosisSummary?.slice(0, 3000) || "Not yet generated"}`;

  // Convert chat messages to Anthropic format, supporting images
  const anthropicMessages: Anthropic.MessageParam[] = messages.map((msg) => {
    if (msg.images?.length) {
      const content: Anthropic.ContentBlockParam[] = [];
      for (const imgUrl of msg.images) {
        const match = imgUrl.match(/^data:([^;]+);base64,(.+)$/);
        if (match) {
          content.push({
            type: "image",
            source: {
              type: "base64",
              media_type: match[1] as "image/jpeg" | "image/png" | "image/webp" | "image/gif",
              data: match[2],
            },
          });
        }
      }
      if (msg.content) {
        content.push({ type: "text", text: msg.content });
      }
      return { role: msg.role, content };
    }
    return { role: msg.role, content: msg.content };
  });

  const client = new Anthropic({ apiKey });

  const stream = client.messages.stream({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    system: `${SYSTEM_PROMPT}\n\n${contextBlock}`,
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
