import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import type { ProtocolIssue, ProtocolOptimization, ProtocolStep } from "@/types/analysis";

interface ChaseRequest {
  protocolText: string;
  issues: ProtocolIssue[];
  optimizations: ProtocolOptimization[];
  steps: ProtocolStep[];
  userEmail?: string;
  userName?: string;
}

export interface ChaseEmail {
  id: string;
  supplier: string;
  contactEmail: string;
  subject: string;
  body: string;
  issueSummary: string;
  severity: "critical" | "warning" | "info" | "optimization";
}

const SYSTEM_PROMPT = `You are an expert laboratory protocol analyst helping researchers contact reagent manufacturers, kit providers, and technical support teams for guidance on protocol issues.

Given a lab protocol and its identified issues, you will:
1. Identify all reagents, kits, instruments, and products mentioned in the protocol
2. Determine which companies manufacture or support each product
3. Generate up to 10 distinct email options — one per issue/product/supplier combination (NOT grouped, so the researcher can choose which to send)
4. Each email addresses a single focused issue or question

Return ONLY valid JSON with this structure:
{
  "emails": [
    {
      "id": "unique-string-id",
      "supplier": "Full company name",
      "contactEmail": "known technical support email for this company",
      "subject": "Technical inquiry: [Product name] - [brief issue topic]",
      "body": "Full email body text (plain text, no HTML)",
      "issueSummary": "One sentence summary of the specific issue this email addresses",
      "severity": "critical | warning | info | optimization"
    }
  ]
}

Known technical support emails:
- Thermo Fisher Scientific / Invitrogen: techsupport@thermofisher.com
- Sigma-Aldrich / Merck: techservice@merckgroup.com
- Abcam: technical@abcam.com
- Bio-Rad: ls_techsupport@bio-rad.com
- New England Biolabs (NEB): info@neb.com
- QIAGEN: techservice@qiagen.com
- Promega: techserv@promega.com
- Cell Signaling Technology (CST): info@cellsignal.com
- R&D Systems / Bio-Techne: info@biotechne.com
- BD Biosciences: biosciences@bd.com
- Lonza: bioscience@lonza.com
- Corning Life Sciences: cls_techsupport@corning.com
- For any other supplier, construct a reasonable support email like techsupport@[company].com

Guidelines for email body:
- Address the technical support team professionally
- Identify the specific product(s) and catalog number(s) if mentioned in the protocol
- State clearly what issue or ambiguity was identified
- Ask a specific, answerable technical question
- Mention the application/use case from the protocol context
- Keep each email focused and under 250 words
- Sign off as the researcher (use the provided name or "A Researcher")
- Aim for 8–10 emails covering a range of issues and suppliers; include optimisation questions if issues are exhausted
- If truly no identifiable supplier products exist, return an empty emails array`;

function buildUserPrompt(req: ChaseRequest): string {
  const issuesList = req.issues
    .map(
      (i, idx) =>
        `Issue ${idx + 1} [${i.severity}]: ${i.description} — Suggestion: ${i.suggestion}${
          i.excerpt ? ` (refers to: "${i.excerpt}")` : ""
        }`
    )
    .join("\n");

  const optsList = req.optimizations
    .slice(0, 5)
    .map(
      (o, idx) =>
        `Optimization ${idx + 1}: ${o.description} — Impact: ${o.impact}${
          o.excerpt ? ` (refers to: "${o.excerpt}")` : ""
        }`
    )
    .join("\n");

  const reagentsList = [
    ...new Set(req.steps.flatMap((s) => s.reagents ?? [])),
  ].join(", ");

  const name = req.userName?.trim() || "A Researcher";

  return `Protocol text:
---
${req.protocolText.slice(0, 3000)}
---

Reagents/products identified in protocol steps: ${reagentsList || "see protocol text"}

Issues found:
${issuesList || "None"}

Optimizations suggested:
${optsList || "None"}

Researcher name: ${name}
Researcher email (for sign-off context): ${req.userEmail}

Please draft technical support emails to the relevant reagent manufacturers for the issues above.`;
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Anthropic API key not configured" },
      { status: 500 }
    );
  }

  let body: ChaseRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { protocolText, issues, optimizations, steps, userEmail, userName } =
    body;

  if (!protocolText) {
    return NextResponse.json(
      { error: "protocolText is required" },
      { status: 400 }
    );
  }

  const client = new Anthropic({ apiKey });

  try {
    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: buildUserPrompt({
            protocolText,
            issues,
            optimizations,
            steps,
            userEmail,
            userName,
          }),
        },
      ],
    });

    const content = message.content[0];
    if (content.type !== "text") {
      return NextResponse.json(
        { error: "Unexpected AI response format" },
        { status: 500 }
      );
    }

    let jsonText = content.text.trim();
    if (jsonText.startsWith("```")) {
      jsonText = jsonText
        .replace(/^```(?:json)?\s*\n?/, "")
        .replace(/\n?```\s*$/, "");
    }

    const parsed = JSON.parse(jsonText);
    return NextResponse.json({ success: true, emails: parsed.emails ?? [] });
  } catch (err) {
    if (err instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Failed to parse AI response" },
        { status: 502 }
      );
    }
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: `Email generation failed: ${msg}` },
      { status: 502 }
    );
  }
}
