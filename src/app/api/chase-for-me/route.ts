import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import type { ProtocolIssue, ProtocolOptimization, ProtocolStep } from "@/types/analysis";
import { requireAuth } from "@/lib/api-guard";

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
3. Generate EXACTLY 8–10 distinct email options — one per issue/product/supplier combination (NOT grouped)
4. Each email addresses a single focused issue or question

IMPORTANT: You MUST always generate at least 5 emails. Use the following categories to reach this minimum if specific issues are limited:
- Reagent-specific technical questions (storage, stability, lot-to-lot variation, substitution options)
- Protocol optimisation questions (e.g. can incubation time be shortened? can concentration be halved?)
- Troubleshooting questions for any ambiguous steps
- Questions about compatibility between products from the same supplier
- Requests for application notes or protocols for the specific assay type
- General reproducibility or QC questions ("What controls do you recommend?")
- Questions about product alternatives or newer catalog replacements
- Requests for Certificate of Analysis or safety data sheets
Never return fewer than 5 emails.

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
- 2–4 sentences maximum. Just the question, nothing else.
- No greeting, no sign-off, no signature, no pleasantries.
- State the product (with catalog number if available), state the problem in one sentence, ask one specific question.
- Example: "We're using [Product X] (Cat# 12345) for [application] and found [issue]. Is [specific question]?"
- The subject line should be crisp: "Question re: [Product] – [topic in ≤6 words]"
- Keep all text short and direct. One sentence per point. No filler.`;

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
  const denied = await requireAuth({ rateLimit: 10, rateWindow: 60_000 });
  if (denied) return denied;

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
      model: "claude-sonnet-4-20250514",
      max_tokens: 8192,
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
