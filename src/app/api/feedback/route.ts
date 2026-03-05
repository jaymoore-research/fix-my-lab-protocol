import { NextRequest, NextResponse } from "next/server";

// Simple in-memory rate limiter: max 5 submissions per IP per 10 minutes
const rateMap = new Map<string, number[]>();
const RATE_WINDOW = 10 * 60 * 1000;
const RATE_LIMIT = 5;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateMap.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW);
  if (timestamps.length >= RATE_LIMIT) return true;
  timestamps.push(now);
  rateMap.set(ip, timestamps);
  return false;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json({ error: "Too many requests. Try again later." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { name, email, message } = body as Record<string, unknown>;

  // Validate & sanitise
  const cleanName = typeof name === "string" ? name.trim().slice(0, 200) : "";
  const cleanEmail = typeof email === "string" ? email.trim().slice(0, 200) : "";
  const cleanMessage = typeof message === "string" ? message.trim().slice(0, 5000) : "";

  if (!cleanMessage) {
    return NextResponse.json({ error: "Message is required" }, { status: 400 });
  }
  if (cleanEmail && !EMAIL_RE.test(cleanEmail)) {
    return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
  }

  const toEmail = process.env.FEEDBACK_TO_EMAIL;
  if (!toEmail) {
    console.log("[Feedback] FEEDBACK_TO_EMAIL not set:", { name: cleanName, email: cleanEmail, message: cleanMessage, at: new Date().toISOString() });
    return NextResponse.json({ ok: true, fallback: true });
  }
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.log("[Feedback]", { name: cleanName, email: cleanEmail, message: cleanMessage, at: new Date().toISOString() });
    return NextResponse.json({ ok: true, fallback: true });
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Fix My Lab Protocol <onboarding@resend.dev>",
      to: toEmail,
      reply_to: cleanEmail || undefined,
      subject: `[Beta Feedback] ${cleanName ? `from ${cleanName}` : "Anonymous"}`,
      text: [
        `Name:  ${cleanName || "Anonymous"}`,
        `Email: ${cleanEmail || "Not provided"}`,
        "",
        cleanMessage,
      ].join("\n"),
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    console.error("[Feedback] Resend error:", err);
    return NextResponse.json({ error: "Failed to send" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
