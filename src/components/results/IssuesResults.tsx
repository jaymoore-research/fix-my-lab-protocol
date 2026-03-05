"use client";

import { AlertTriangle, CheckCircle, Info } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { ProtocolIssue } from "@/types/analysis";

interface IssuesResultsProps {
  issues: ProtocolIssue[];
}

const severityIcon = {
  critical: AlertTriangle,
  warning: AlertTriangle,
  info: Info,
};

export function IssuesResults({ issues }: IssuesResultsProps) {
  if (issues.length === 0) {
    return (
      <div className="flex items-center gap-2 py-2 text-sm text-gray-500">
        <CheckCircle className="h-4 w-4 text-emerald-500" />
        No issues found -- protocol looks good.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {issues.map((issue, idx) => {
        const Icon = severityIcon[issue.severity];
        return (
          <Card key={idx} className="p-4 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2">
                <Icon className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-gray-900">{issue.description}</p>
              </div>
              <Badge variant={issue.severity}>{issue.severity}</Badge>
            </div>
            {issue.step != null && (
              <p className="text-xs text-gray-400">Step {issue.step}</p>
            )}
            {issue.suggestion && (
              <p className="text-sm text-primary-700 bg-primary-50 rounded-md p-2">
                {issue.suggestion}
              </p>
            )}
          </Card>
        );
      })}
    </div>
  );
}
