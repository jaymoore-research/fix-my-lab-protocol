"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Loader2,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Globe,
  Lightbulb,
  CheckCircle2,
  Search,
  TriangleAlert,
  Plus,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useProtocolContext } from "@/context/ProtocolContext";
import type { AnalysisResult } from "@/types/analysis";
import type { PotentialIssuesResult, KnownIssue } from "@/app/api/potential-issues/route";

interface PotentialIssuesProps {
  analysis: AnalysisResult;
  protocolText: string;
  prefetchedData?: PotentialIssuesResult | null;
  prefetchedLoading?: boolean;
}

const SEVERITY_STYLES: Record<KnownIssue["severity"], { badge: string; icon: React.ReactNode; border: string }> = {
  high: {
    badge: "bg-red-100 text-red-700 border border-red-200",
    icon: <TriangleAlert className="w-3.5 h-3.5 text-red-500" />,
    border: "border-l-4 border-l-red-400",
  },
  medium: {
    badge: "bg-amber-100 text-amber-700 border border-amber-200",
    icon: <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />,
    border: "border-l-4 border-l-amber-400",
  },
  low: {
    badge: "bg-blue-100 text-blue-700 border border-blue-200",
    icon: <Lightbulb className="w-3.5 h-3.5 text-blue-500" />,
    border: "border-l-4 border-l-blue-400",
  },
};

function IssueCard({ issue }: { issue: KnownIssue }) {
  const [expanded, setExpanded] = useState(false);
  const { addNote } = useProtocolContext();
  const styles = SEVERITY_STYLES[issue.severity];

  return (
    <div className={`rounded-lg border bg-white shadow-sm ${styles.border}`}>
      <button
        className="w-full text-left px-4 py-3 flex items-start gap-3"
        onClick={() => setExpanded((v) => !v)}
      >
        <span className="flex-shrink-0 mt-0.5">{styles.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-slate-800">{issue.title}</span>
            <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium ${styles.badge}`}>
              {issue.severity}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed line-clamp-2">{issue.description}</p>
        </div>
        <span className="flex-shrink-0 mt-0.5 text-slate-400">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-3 border-t border-slate-100 pt-3">
          <p className="text-sm text-slate-700 leading-relaxed">{issue.description}</p>

          <div className="grid sm:grid-cols-2 gap-3">
            {/* Causes */}
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Common causes</p>
              <ul className="space-y-1.5">
                {issue.causes.map((cause, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 flex-shrink-0 mt-1.5" />
                    {cause}
                  </li>
                ))}
              </ul>
            </div>

            {/* Solutions */}
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">How to fix</p>
              <ul className="space-y-1.5">
                {issue.solutions.map((sol, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                    <CheckCircle2 className="w-3 h-3 text-green-500 flex-shrink-0 mt-0.5" />
                    {sol}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Search more + Add to protocol */}
          <div className="flex items-center gap-2 pt-1 flex-wrap">
            <a
              href={`https://www.reddit.com/search/?q=${encodeURIComponent(issue.searchQuery)}&restrict_sr=false`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-orange-600 hover:text-orange-700 hover:underline"
            >
              <Search className="w-3 h-3" />
              Search Reddit
            </a>
            <span className="text-slate-300">·</span>
            <a
              href={`https://www.researchgate.net/search?q=${encodeURIComponent(issue.searchQuery)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-teal-600 hover:text-teal-700 hover:underline"
            >
              <ExternalLink className="w-3 h-3" />
              ResearchGate
            </a>
            <span className="text-slate-300">·</span>
            <a
              href={`https://www.google.com/search?q=${encodeURIComponent(issue.searchQuery + " troubleshooting")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 hover:underline"
            >
              <Globe className="w-3 h-3" />
              Google
            </a>
            <span className="text-slate-300">·</span>
            <button
              onClick={() => {
                const noteContent = `[${issue.severity.toUpperCase()}] ${issue.title}: ${issue.solutions[0] || issue.description}`;
                addNote("common-issues", noteContent);
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors"
            >
              <Plus className="w-3 h-3" />
              Add to protocol
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="rounded-lg border bg-white shadow-sm p-4 animate-pulse">
      <div className="flex items-start gap-3">
        <div className="w-4 h-4 rounded-full bg-slate-200 flex-shrink-0 mt-0.5" />
        <div className="flex-1 space-y-2">
          <div className="h-3.5 bg-slate-200 rounded w-2/3" />
          <div className="h-3 bg-slate-100 rounded w-full" />
          <div className="h-3 bg-slate-100 rounded w-4/5" />
        </div>
      </div>
    </div>
  );
}

export function PotentialIssues({ analysis, protocolText, prefetchedData, prefetchedLoading }: PotentialIssuesProps) {
  const [issuesData, setIssuesData] = useState<PotentialIssuesResult | null>(prefetchedData ?? null);
  const [issuesLoading, setIssuesLoading] = useState(prefetchedLoading ?? !prefetchedData);
  const [error, setError] = useState<string | null>(null);
  const hasFetched = useRef(!!prefetchedData);

  // Sync prefetched data when it arrives
  useEffect(() => {
    if (prefetchedData) {
      setIssuesData(prefetchedData);
      setIssuesLoading(false);
      hasFetched.current = true;
    }
  }, [prefetchedData]);

  useEffect(() => {
    if (prefetchedLoading !== undefined) {
      setIssuesLoading(prefetchedLoading);
    }
  }, [prefetchedLoading]);

  // Fallback: fetch if no prefetched data provided
  useEffect(() => {
    if (hasFetched.current || prefetchedData !== undefined) return;
    hasFetched.current = true;

    async function fetchAll() {
      setIssuesLoading(true);
      try {
        const res = await fetch("/api/potential-issues", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            protocolText,
            protocolTitle: analysis.protocolTitle,
            steps: analysis.steps,
            issues: analysis.issues,
            optimizations: analysis.optimizations,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.error || "Failed to fetch potential issues");
        setIssuesData(data);
        setIssuesLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
        setIssuesLoading(false);
      }
    }

    fetchAll();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (issuesLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3 text-slate-500 py-2">
          <Loader2 className="w-5 h-5 animate-spin text-orange-500 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-slate-700">Researching common issues…</p>
            <p className="text-xs text-slate-500">Searching for known problems with this protocol type.</p>
          </div>
        </div>
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="text-center py-10">
        <AlertTriangle className="w-10 h-10 text-red-400 mx-auto mb-3" />
        <p className="font-medium text-slate-800">Could not load potential issues</p>
        <p className="text-sm text-slate-500 mt-1">{error}</p>
      </Card>
    );
  }

  if (!issuesData) return null;

  const totalIssues = issuesData.stages.reduce((n, s) => n + s.issues.length, 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
          <Globe className="w-5 h-5 text-orange-500" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Common Issues — {issuesData.protocolType}
          </h3>
          <p className="text-sm text-slate-500 mt-0.5">
            {totalIssues} commonly-reported problems across {issuesData.stages.length} stages of this protocol type, drawn from troubleshooting guides, forums, and technical documentation.
          </p>
        </div>
      </div>

      {/* Stages */}
      <div className="space-y-6">
        {issuesData.stages.map((stage) => (
          <section key={stage.stage}>
            <div className="flex items-center gap-2 mb-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest px-2">
                {stage.stage}
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>
            <div className="space-y-2">
              {stage.issues.map((issue) => (
                <IssueCard key={issue.id} issue={issue} />
              ))}
            </div>
          </section>
        ))}
      </div>

    </div>
  );
}
