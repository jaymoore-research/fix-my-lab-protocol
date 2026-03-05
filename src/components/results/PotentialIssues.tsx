"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Loader2,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  MessageSquare,
  Globe,
  Lightbulb,
  CheckCircle2,
  ThumbsUp,
  Search,
  TriangleAlert,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { AnalysisResult } from "@/types/analysis";
import type { PotentialIssuesResult, KnownIssue } from "@/app/api/potential-issues/route";
import type { CommunityThread } from "@/app/api/search-community/route";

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

          {/* Search more */}
          <div className="flex items-center gap-2 pt-1">
            <a
              href={`https://www.reddit.com/search/?q=${encodeURIComponent(issue.searchQuery)}&restrict_sr=false`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-orange-600 hover:text-orange-700 hover:underline"
            >
              <MessageSquare className="w-3 h-3" />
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
          </div>
        </div>
      )}
    </div>
  );
}

function RedditCard({ thread }: { thread: CommunityThread }) {
  const age = Math.round((Date.now() / 1000 - thread.createdUtc) / (3600 * 24));
  const ageLabel = age < 30 ? `${age}d ago` : age < 365 ? `${Math.round(age / 30)}mo ago` : `${Math.round(age / 365)}y ago`;

  return (
    <a
      href={thread.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block rounded-lg border bg-white shadow-sm hover:shadow-md transition-shadow p-3 group"
    >
      <div className="flex items-start gap-2">
        <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0 mt-0.5">
          <MessageSquare className="w-3 h-3 text-orange-500" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-slate-800 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
            {thread.title}
          </p>
          {thread.snippet && (
            <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">{thread.snippet}</p>
          )}
          <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-400">
            <span className="text-orange-500 font-medium">r/{thread.subreddit}</span>
            <span className="flex items-center gap-1">
              <ThumbsUp className="w-3 h-3" /> {thread.score}
            </span>
            <span className="flex items-center gap-1">
              <MessageSquare className="w-3 h-3" /> {thread.numComments}
            </span>
            <span>{ageLabel}</span>
            <ExternalLink className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>
      </div>
    </a>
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
  const [threads, setThreads] = useState<CommunityThread[]>([]);
  const [issuesLoading, setIssuesLoading] = useState(prefetchedLoading ?? !prefetchedData);
  const [threadsLoading, setThreadsLoading] = useState(false);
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

  // Fetch Reddit threads when issues data arrives
  useEffect(() => {
    if (!issuesData?.communitySearchQueries?.length) return;
    setThreadsLoading(true);
    const query = issuesData.communitySearchQueries.slice(0, 2).join(" OR ");
    fetch("/api/search-community", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, maxResults: 6 }),
    })
      .then((res) => res.json())
      .then((data) => { if (data.success) setThreads(data.threads ?? []); })
      .catch((err) => { console.error("Reddit fetch failed:", err); })
      .finally(() => setThreadsLoading(false));
  }, [issuesData]);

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

      {/* Community discussions */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-orange-500" />
          <h4 className="text-sm font-semibold text-slate-700">Community discussions</h4>
          <span className="text-xs text-slate-400">from Reddit lab communities</span>
          {threadsLoading && <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400 ml-1" />}
        </div>

        {/* Search query chips */}
        {issuesData.communitySearchQueries.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {issuesData.communitySearchQueries.map((q, i) => (
              <a
                key={i}
                href={`https://www.reddit.com/search/?q=${encodeURIComponent(q)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-slate-200 bg-white text-xs text-slate-600 hover:border-orange-300 hover:text-orange-600 transition-colors"
              >
                <Search className="w-3 h-3" />
                {q}
              </a>
            ))}
          </div>
        )}

        {threadsLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : threads.length === 0 ? (
          <Card className="py-6 text-center">
            <p className="text-sm text-slate-500">No community threads found. Try the search links above.</p>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 gap-2">
            {threads.map((thread) => (
              <RedditCard key={thread.id} thread={thread} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
