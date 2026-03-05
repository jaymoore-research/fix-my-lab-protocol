"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Calculator,
  Plus,
  Loader2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useProtocolContext } from "@/context/ProtocolContext";

export interface MathVerification {
  id: string;
  excerpt: string;
  category: string;
  statedValue: string;
  expectedValue: string;
  correct: boolean;
  explanation: string;
  step?: number;
  severity: "error" | "warning" | "ok";
}

export interface MathCheckResult {
  summary: string;
  totalChecked: number;
  errors: number;
  warnings: number;
  verifications: MathVerification[];
}

interface MathCheckProps {
  data: MathCheckResult | null;
  loading: boolean;
}

const SEVERITY_STYLES: Record<MathVerification["severity"], { badge: string; icon: React.ReactNode; border: string }> = {
  error: {
    badge: "bg-red-100 text-red-700 border border-red-200",
    icon: <XCircle className="w-3.5 h-3.5 text-red-500" />,
    border: "border-l-4 border-l-red-400",
  },
  warning: {
    badge: "bg-amber-100 text-amber-700 border border-amber-200",
    icon: <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />,
    border: "border-l-4 border-l-amber-400",
  },
  ok: {
    badge: "bg-emerald-100 text-emerald-700 border border-emerald-200",
    icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />,
    border: "border-l-4 border-l-emerald-300",
  },
};

const CATEGORY_LABELS: Record<string, string> = {
  dilution: "Dilution",
  concentration: "Concentration",
  volume: "Volume",
  molarity: "Molarity",
  ratio: "Ratio",
  temperature: "Temperature",
  centrifuge: "Centrifuge",
  time: "Time/Duration",
  mass: "Mass/Weight",
  other: "Other",
};

function VerificationCard({ v }: { v: MathVerification }) {
  const [expanded, setExpanded] = useState(v.severity !== "ok");
  const { addNote } = useProtocolContext();
  const style = SEVERITY_STYLES[v.severity];

  return (
    <div className={`bg-white rounded-lg border ${style.border} overflow-hidden`}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-2 p-3 text-left hover:bg-slate-50 transition-colors"
      >
        {style.icon}
        <span className="flex-1 text-sm font-medium text-slate-800 line-clamp-1">
          {v.excerpt}
        </span>
        <span className="text-xs text-slate-500">
          {CATEGORY_LABELS[v.category] || v.category}
        </span>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-slate-400 flex-shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
        )}
      </button>

      {expanded && (
        <div className="px-3 pb-3 space-y-2 border-t border-slate-100 pt-2">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-slate-500">Stated: </span>
              <span className={`font-mono font-medium ${v.correct ? "text-slate-700" : "text-red-600 line-through"}`}>
                {v.statedValue}
              </span>
            </div>
            <div>
              <span className="text-slate-500">Expected: </span>
              <span className={`font-mono font-medium ${v.correct ? "text-emerald-600" : "text-emerald-600"}`}>
                {v.expectedValue}
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-600">{v.explanation}</p>
          {v.step && (
            <p className="text-[10px] text-slate-400">Step {v.step}</p>
          )}

          {v.severity !== "ok" && (
            <button
              onClick={() => addNote(
                "manual",
                `[MATH ${v.severity.toUpperCase()}] ${v.excerpt}: stated ${v.statedValue}, expected ${v.expectedValue}. ${v.explanation}`,
              )}
              className="flex items-center gap-1 text-[10px] text-indigo-600 hover:text-indigo-800 font-medium mt-1"
            >
              <Plus className="w-3 h-3" />
              Add to protocol
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function MathCheck({ data, loading }: MathCheckProps) {
  if (loading) {
    return (
      <Card>
        <div className="flex items-center gap-3 py-8 justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
          <span className="text-sm text-slate-500">Verifying calculations...</span>
        </div>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card>
        <div className="text-center py-8">
          <Calculator className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-sm text-slate-500">No math verification data available.</p>
        </div>
      </Card>
    );
  }

  const errors = data.verifications.filter((v) => v.severity === "error");
  const warnings = data.verifications.filter((v) => v.severity === "warning");
  const oks = data.verifications.filter((v) => v.severity === "ok");

  return (
    <div className="space-y-4">
      {/* Summary */}
      <Card>
        <div className="flex items-center gap-3 mb-3">
          <Calculator className="w-5 h-5 text-indigo-500" />
          <h3 className="text-sm font-semibold text-slate-800">Math Verification</h3>
        </div>
        <p className="text-sm text-slate-600 mb-3">{data.summary}</p>
        <div className="flex gap-3">
          <Badge variant={data.errors > 0 ? "error" : "pass"}>
            {data.totalChecked} checked
          </Badge>
          {data.errors > 0 && (
            <Badge variant="error">{data.errors} error{data.errors !== 1 ? "s" : ""}</Badge>
          )}
          {data.warnings > 0 && (
            <Badge variant="warning">{data.warnings} warning{data.warnings !== 1 ? "s" : ""}</Badge>
          )}
          {data.errors === 0 && data.warnings === 0 && (
            <Badge variant="pass">All calculations verified</Badge>
          )}
        </div>
      </Card>

      {/* Errors first */}
      {errors.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-red-600 uppercase tracking-wide">Errors</h4>
          {errors.map((v) => <VerificationCard key={v.id} v={v} />)}
        </div>
      )}

      {/* Warnings */}
      {warnings.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-amber-600 uppercase tracking-wide">Warnings</h4>
          {warnings.map((v) => <VerificationCard key={v.id} v={v} />)}
        </div>
      )}

      {/* Verified OK */}
      {oks.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-emerald-600 uppercase tracking-wide">Verified Correct</h4>
          {oks.map((v) => <VerificationCard key={v.id} v={v} />)}
        </div>
      )}
    </div>
  );
}
