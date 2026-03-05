import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import type { ProtocolIssue, ProtocolOptimization, ProtocolStep } from "@/types/analysis";
import { requireAuth } from "@/lib/api-guard";

interface PotentialIssuesRequest {
  protocolText: string;
  protocolTitle: string;
  steps: ProtocolStep[];
  issues: ProtocolIssue[];
  optimizations: ProtocolOptimization[];
}

export interface KnownIssue {
  id: string;
  title: string;
  description: string;
  causes: string[];
  solutions: string[];
  severity: "high" | "medium" | "low";
  searchQuery: string;
}

export interface ProtocolStageIssues {
  stage: string;
  issues: KnownIssue[];
}

export interface PotentialIssuesResult {
  protocolType: string;
  stages: ProtocolStageIssues[];
  communitySearchQueries: string[];
}

const SYSTEM_PROMPT = `You are a senior laboratory researcher and troubleshooting expert with deep knowledge of common failure modes in lab protocols.

Given a protocol, generate a comprehensive list of potential issues that researchers COMMONLY ENCOUNTER in practice — drawn from your knowledge of lab forums, troubleshooting guides, scientific literature, and technical support documentation.

Focus on:
- Known failure modes at each key stage of this specific protocol type
- Reagent-specific issues (e.g. lot variability, storage degradation, concentration errors)
- Equipment and environmental pitfalls (temperature, pH, timing)
- Operator technique issues commonly reported for this protocol type
- Issues that look like they worked but give wrong results (false positives/negatives)

Do NOT duplicate issues already identified in the analysis. Generate ADDITIONAL issues that are commonly encountered but may not be flagged by static analysis.

Return ONLY valid JSON:
{
  "protocolType": "short name for this protocol type (e.g. 'Western Blot', 'PCR', 'Cell Culture', 'ELISA')",
  "stages": [
    {
      "stage": "Stage name (e.g. 'Sample Preparation', 'Gel Electrophoresis', 'Antibody Incubation')",
      "issues": [
        {
          "id": "unique short id",
          "title": "Short title for this issue (under 60 chars)",
          "description": "2-3 sentence description of the problem and why it happens",
          "causes": ["cause 1", "cause 2", "cause 3"],
          "solutions": ["actionable fix 1", "actionable fix 2", "actionable fix 3"],
          "severity": "high | medium | low",
          "searchQuery": "google/forum search query to find more info about this specific issue"
        }
      ]
    }
  ],
  "communitySearchQueries": [
    "3-5 targeted search queries to find real forum discussions about this protocol's issues"
  ]
}

Guidelines:
- Generate 2-4 stages relevant to this protocol, with 2-4 issues per stage
- severity "high" = experiment likely fails or gives wrong results; "medium" = reduced quality/yield; "low" = minor inconvenience
- Keep solutions actionable and specific
- communitySearchQueries should be what a frustrated researcher would type into Reddit or ResearchGate

Style:
- Keep titles, descriptions, causes, and solutions SHORT — one sentence each max.
- Use bullet points, not paragraphs. No filler or hedging.`;

export async function POST(request: NextRequest) {
  const denied = await requireAuth({ rateLimit: 10, rateWindow: 60_000 });
  if (denied) return denied;

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Anthropic API key not configured" }, { status: 500 });
  }

  let body: PotentialIssuesRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { protocolText, protocolTitle, steps, issues, optimizations } = body;

  if (!protocolText) {
    return NextResponse.json({ error: "protocolText is required" }, { status: 400 });
  }

  const alreadyFlagged = [
    ...issues.map((i) => `[${i.severity}] ${i.description}`),
    ...optimizations.map((o) => `[optimization] ${o.description}`),
  ].join("\n");

  const reagents = [...new Set(steps.flatMap((s) => s.reagents ?? []))].join(", ");

  const userPrompt = `Protocol title: ${protocolTitle || "Unknown"}

Protocol text:
---
${protocolText.slice(0, 2500)}
---

Reagents/products in this protocol: ${reagents || "see protocol text"}

Issues ALREADY identified by static analysis (do not repeat these):
${alreadyFlagged || "None"}

Generate potential issues that are commonly encountered with this type of protocol that go BEYOND the already-flagged issues above.`;

  const client = new Anthropic({ apiKey });

  try {
    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 6000,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userPrompt }],
    });

    const content = message.content[0];
    if (content.type !== "text") {
      return NextResponse.json({ error: "Unexpected AI response format" }, { status: 500 });
    }

    let jsonText = content.text.trim();
    if (jsonText.startsWith("```")) {
      jsonText = jsonText.replace(/^```(?:json)?\s*\n?/, "").replace(/\n?```\s*$/, "");
    }

    const parsed: PotentialIssuesResult = JSON.parse(jsonText);
    return NextResponse.json({ success: true, ...parsed });
  } catch (err) {
    if (err instanceof SyntaxError) {
      console.error("[potential-issues] JSON parse error:", (err as Error).message);
      return NextResponse.json({ error: "Failed to parse AI response" }, { status: 502 });
    }
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: `Failed: ${msg}` }, { status: 502 });
  }
}
