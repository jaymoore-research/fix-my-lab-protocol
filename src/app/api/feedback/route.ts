import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { name, email, message } = await req.json();

  if (!message?.trim()) {
    return NextResponse.json({ error: "Message is required" }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    // No email service configured — log so feedback isn't silently lost
    console.log("[Feedback]", { name, email, message, at: new Date().toISOString() });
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
      to: "j.alex.moore@gmail.com",
      reply_to: email || undefined,
      subject: `[Beta Feedback] ${name ? `from ${name}` : "Anonymous"}`,
      text: [
        `Name:  ${name || "Anonymous"}`,
        `Email: ${email || "Not provided"}`,
        "",
        message,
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
