import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(req: NextRequest) {
  const { name, email, message } = await req.json();

  if (!message?.trim()) {
    return NextResponse.json({ error: "Message is required" }, { status: 400 });
  }

  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;

  if (!user || !pass) {
    // Fallback: log to server console so feedback isn't silently lost
    console.log("[Feedback]", { name, email, message, at: new Date().toISOString() });
    return NextResponse.json({ ok: true, fallback: true });
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: `"Fix My Lab Protocol" <${user}>`,
    to: "j.alex.moore@gmail.com",
    replyTo: email || user,
    subject: `[Beta Feedback] ${name ? `from ${name}` : "Anonymous"}`,
    text: [
      `Name:  ${name || "Anonymous"}`,
      `Email: ${email || "Not provided"}`,
      "",
      message,
    ].join("\n"),
  });

  return NextResponse.json({ ok: true });
}
