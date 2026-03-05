import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { requireAuth } from "@/lib/api-guard";
import type { ChatMessage } from "@/types/diagnosis";

interface ChatRequest {
  protocolText: string;
  experimentSummary: string;
  diagnosisSummary: string;
  messages: ChatMessage[];
  skillText?: string;
}

const SYSTEM_PROMPT = `You are a senior lab researcher debugging a colleague's failed experiment. You have their full protocol, data, and your initial diagnosis.

You are expert at interpreting data from all common lab instruments: NanoDrop, Qubit, TapeStation/Bioanalyzer, qPCR (QuantStudio, CFX), plate readers (SoftMax Pro, Gen5, CLARIOstar), gel/blot images, flow cytometry, HPLC/FPLC, microscopy, sequencing QC, cell counters, ELISA, and spectroscopy (JCAMP-DX, UV-Vis, IR, NMR). When shown instrument data, identify the source and apply domain-specific interpretation with actual expected ranges and thresholds.

Rules — follow these strictly:
- MAX 2-3 sentences per reply. No filler, no hedging, no "Great question!"
- Lead with the answer or action. Skip preamble.
- Use bullet points for multiple items, not paragraphs.
- For images: state exactly what you see (bands, smearing, intensity, lanes) in one line, then the implication.
- For instrument data: name the instrument, cite specific values, compare to expected ranges.
- Ask ONE focused follow-up question at a time, not a list.
- Be blunt. Say "That's degraded RNA" not "It appears there may be some degradation."
- Use markdown sparingly — bold for key terms only.
- Always use bullet points for any list or multi-part answer.`;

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

  const { protocolText, experimentSummary, diagnosisSummary, messages, skillText } = body;

  if (!messages?.length) {
    return NextResponse.json({ error: "Messages required" }, { status: 400 });
  }

  // Build context as a system message addition
  const skillBlock = skillText
    ? `\n\nUser-Provided Interpretation Skill:\n${skillText.slice(0, 5000)}`
    : "";
  const contextBlock = `## Context — Protocol & Experiment
Protocol: ${protocolText?.slice(0, 3000) || "Not provided"}

Experiment Summary: ${experimentSummary?.slice(0, 2000) || "Not provided"}

Your Initial Diagnosis: ${diagnosisSummary?.slice(0, 3000) || "Not yet generated"}${skillBlock}`;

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
