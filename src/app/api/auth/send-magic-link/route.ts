import { SignJWT } from "jose";
import { Resend } from "resend";
import { NextResponse } from "next/server";

const ALLOWED_DOMAIN = "ukdri.ac.uk";

export async function POST(req: Request) {
  const { email } = await req.json();

  if (
    typeof email !== "string" ||
    !email.endsWith(`@${ALLOWED_DOMAIN}`)
  ) {
    return NextResponse.json(
      { error: "Only @ukdri.ac.uk email addresses can sign in." },
      { status: 403 }
    );
  }

  const secret = new TextEncoder().encode(process.env.AUTH_SECRET);
  const token = await new SignJWT({ email })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("15m")
    .sign(secret);

  const baseUrl = process.env.NEXTAUTH_URL
    || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

  const link = `${baseUrl}/auth/verify?token=${token}`;

  const resend = new Resend(process.env.RESEND_API_KEY);
  const fromAddress = process.env.EMAIL_FROM || "Fix My Lab Protocol <onboarding@resend.dev>";

  const { error } = await resend.emails.send({
    from: fromAddress,
    to: email,
    subject: "Sign in to Fix My Lab Protocol",
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 32px;">
        <h2 style="color: #1e293b;">Fix My Lab Protocol</h2>
        <p style="color: #475569;">Click the button below to sign in. This link expires in 15 minutes.</p>
        <a href="${link}" style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">
          Sign in
        </a>
        <p style="color: #94a3b8; font-size: 13px; margin-top: 24px;">If you didn't request this, you can ignore this email.</p>
      </div>
    `,
  });

  if (error) {
    console.error("Resend error:", error);
    return NextResponse.json(
      { error: "Failed to send email. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
