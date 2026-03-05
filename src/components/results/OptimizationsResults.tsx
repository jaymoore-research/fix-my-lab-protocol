"use client";

import { Lightbulb } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { ProtocolOptimization } from "@/types/analysis";

interface OptimizationsResultsProps {
  optimizations: ProtocolOptimization[];
}

export function OptimizationsResults({ optimizations }: OptimizationsResultsProps) {
  if (optimizations.length === 0) {
    return (
      <p className="text-sm text-gray-500 py-2">
        No optimizations suggested.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {optimizations.map((opt, idx) => (
        <Card key={idx} className="p-4 space-y-2">
          <div className="flex items-start gap-2">
            <Lightbulb className="h-4 w-4 mt-0.5 text-amber-500 flex-shrink-0" />
            <p className="text-sm text-gray-900">{opt.description}</p>
          </div>
          {opt.step != null && (
            <p className="text-xs text-gray-400">Step {opt.step}</p>
          )}
          <p className="text-sm text-emerald-700 bg-emerald-50 rounded-md p-2">
            Impact: {opt.impact}
          </p>
        </Card>
      ))}
    </div>
  );
}
