"use client";

import { CheckCircle2, AlertTriangle, XCircle, Info } from "lucide-react";
import { Accordion } from "@/components/ui/Accordion";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/Skeleton";

type SectionSeverity = "critical" | "warning" | "info" | "pass";

interface ResultSectionProps {
  title: string;
  status: "idle" | "streaming" | "loading" | "complete" | "error";
  itemCount?: number;
  severity?: SectionSeverity;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

function StatusIcon({ severity }: { severity?: SectionSeverity }) {
  if (!severity || severity === "pass") {
    return <CheckCircle2 className="h-5 w-5 text-emerald-500" />;
  }
  if (severity === "critical") {
    return <XCircle className="h-5 w-5 text-red-500" />;
  }
  if (severity === "warning") {
    return <AlertTriangle className="h-5 w-5 text-amber-500" />;
  }
  return <Info className="h-5 w-5 text-blue-500" />;
}

export function ResultSection({
  title,
  status,
  itemCount,
  severity,
  defaultOpen = true,
  children,
}: ResultSectionProps) {
  const isLoading = status === "streaming" || status === "loading";

  const titleContent = (
    <span className="flex items-center gap-2">
      {!isLoading && <StatusIcon severity={severity} />}
      <span>{title}</span>
      {typeof itemCount === "number" && !isLoading && (
        <Badge variant={severity || "info"}>{itemCount}</Badge>
      )}
    </span>
  );

  return (
    <Accordion title={titleContent} defaultOpen={defaultOpen}>
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton height="4rem" />
          <Skeleton height="4rem" />
          <Skeleton height="4rem" />
        </div>
      ) : (
        children
      )}
    </Accordion>
  );
}
