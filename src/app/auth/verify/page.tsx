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

    signIn("magic-link", { token, redirect: false }).then((result) => {
      if (result?.ok) {
        setStatus("success");
        window.location.href = "/";
      } else {
        setStatus("error");
      }
    });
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
