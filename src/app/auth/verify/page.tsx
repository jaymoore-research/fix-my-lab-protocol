"use client";

import { Suspense, useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { Loader2, CheckCircle, XCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";

function VerifyContent() {
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"verifying" | "success" | "error">("verifying");

  useEffect(() => {
    const token = searchParams.get("token");
    if (!token) {
      setStatus("error");
      return;
    }

    // Email clients open links in a fresh tab with no cookies.
    // NextAuth's signIn() needs a valid CSRF cookie, which requires
    // a round-trip to /api/auth/csrf first. We fetch it, wait for the
    // cookie to settle, then sign in. Retry up to 2 times on failure.
    const attemptSignIn = async (retriesLeft: number): Promise<void> => {
      try {
        // Fetch CSRF token — ensures the cookie is set
        await fetch("/api/auth/csrf", { credentials: "include" });
        // Give the browser time to persist the cookie
        await new Promise((r) => setTimeout(r, 300));

        const result = await signIn("magic-link", { token, redirect: false });
        if (result?.ok) {
          setStatus("success");
          window.location.href = "/";
        } else if (retriesLeft > 0) {
          await new Promise((r) => setTimeout(r, 800));
          return attemptSignIn(retriesLeft - 1);
        } else {
          setStatus("error");
        }
      } catch {
        if (retriesLeft > 0) {
          await new Promise((r) => setTimeout(r, 800));
          return attemptSignIn(retriesLeft - 1);
        }
        setStatus("error");
      }
    };

    attemptSignIn(2);
  }, [searchParams]);

  return (
    <div className="max-w-md mx-auto px-6 text-center space-y-4">
      {status === "verifying" && (
        <>
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
          <p className="text-slate-600">Signing you in...</p>
        </>
      )}
      {status === "success" && (
        <>
          <CheckCircle className="w-8 h-8 text-green-600 mx-auto" />
          <p className="text-slate-600">Signed in! Redirecting...</p>
        </>
      )}
      {status === "error" && (
        <>
          <XCircle className="w-8 h-8 text-red-600 mx-auto" />
          <p className="text-slate-900 font-semibold">Invalid or expired link</p>
          <p className="text-slate-600">Please request a new sign-in link.</p>
          <a href="/" className="text-blue-600 underline">Back to home</a>
        </>
      )}
    </div>
  );
}

export default function VerifyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50 flex items-center justify-center">
      <Suspense fallback={<Loader2 className="w-8 h-8 text-blue-600 animate-spin" />}>
        <VerifyContent />
      </Suspense>
    </div>
  );
}
