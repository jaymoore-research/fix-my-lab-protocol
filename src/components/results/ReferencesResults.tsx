"use client";

import { BookOpen } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { ProtocolReference } from "@/types/analysis";

interface ReferencesResultsProps {
  references: ProtocolReference[];
}

export function ReferencesResults({ references }: ReferencesResultsProps) {
  if (references.length === 0) {
    return (
      <p className="text-sm text-gray-500 py-2">
        No references found.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {references.map((ref, idx) => (
        <Card key={idx} className="p-4 space-y-2">
          <div className="flex items-start gap-2">
            <BookOpen className="h-4 w-4 mt-0.5 text-blue-500 flex-shrink-0" />
            <h4 className="text-sm font-semibold text-gray-900">{ref.title}</h4>
          </div>
          <p className="text-sm text-gray-600">{ref.relevance}</p>
        </Card>
      ))}
    </div>
  );
}
