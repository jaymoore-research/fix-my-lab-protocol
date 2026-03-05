"use client";

import { useState, FormEvent } from "react";
import { Mail, Beaker, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SignInGate() {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSending(true);
    setError("");

    const res = await fetch("/api/auth/send-magic-link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim().toLowerCase() }),
    });

    if (res.ok) {
      setSent(true);
    } else {
      const data = await res.json();
      setError(data.error || "Something went wrong.");
    }
    setSending(false);
  }

  if (sent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50 flex items-center justify-center">
        <div className="max-w-md mx-auto px-6 text-center space-y-6">
          <div className="w-14 h-14 rounded-xl bg-green-100 flex items-center justify-center mx-auto">
            <Mail className="w-7 h-7 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Check your email</h1>
          <p className="text-slate-600">
            We sent a sign-in link to <strong>{email}</strong>. Click the link to access Fix My Lab Protocol.
          </p>
          <p className="text-sm text-slate-400">The link expires in 15 minutes.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50 flex items-center justify-center">
      <div className="max-w-md mx-auto px-6 text-center space-y-6">
        <div className="w-14 h-14 rounded-xl bg-blue-600 flex items-center justify-center mx-auto">
          <Beaker className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Fix My Lab Protocol</h1>
        <p className="text-slate-600">
          AI-powered protocol analysis for UKDRI researchers. Enter your <strong>@ukdri.ac.uk</strong> email to sign in.
        </p>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="email"
            placeholder="you@ukdri.ac.uk"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button variant="primary" size="lg" type="submit" disabled={sending}>
            {sending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Mail className="w-4 h-4" />
                Send sign-in link
              </>
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
