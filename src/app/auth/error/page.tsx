"use client";

import { Beaker, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AuthError() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50 flex items-center justify-center">
      <div className="max-w-md mx-auto px-6 text-center space-y-6">
        <div className="w-14 h-14 rounded-xl bg-red-100 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-7 h-7 text-red-600" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Access Denied</h1>
        <p className="text-slate-600">
          Fix My Lab Protocol is restricted to <strong>@ukdri.ac.uk</strong> accounts.
          Please sign in with your UKDRI Microsoft account.
        </p>
        <Button
          variant="primary"
          onClick={() => (window.location.href = "/api/auth/signin")}
        >
          <Beaker className="w-4 h-4" />
          Try Again
        </Button>
      </div>
    </div>
  );
}
