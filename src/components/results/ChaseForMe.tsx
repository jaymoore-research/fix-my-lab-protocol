"use client";

import React, { useState, useEffect } from "react";
import {
  Mail,
  Loader2,
  Building2,
  AlertTriangle,
  Info,
  Lightbulb,
  Copy,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  CheckCircle,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { AnalysisResult } from "@/types/analysis";
import type { ChaseEmail } from "@/app/api/chase-for-me/route";

interface ChaseForMeProps {
  analysis: AnalysisResult;
  protocolText: string;
  prefetchedEmails?: ChaseEmail[];
  prefetchedLoading?: boolean;
}

const SEVERITY_BG: Record<string, string> = {
  critical: "bg-red-100",
  warning: "bg-amber-100",
  info: "bg-blue-100",
  optimization: "bg-amber-100",
};

const SEVERITY_ICON: Record<string, React.ReactNode> = {
  critical: <AlertTriangle className="w-4 h-4 text-red-600" />,
  warning: <AlertTriangle className="w-4 h-4 text-amber-600" />,
  info: <Info className="w-4 h-4 text-blue-600" />,
  optimization: <Lightbulb className="w-4 h-4 text-amber-600" />,
};

function buildMailtoLink(emailItem: ChaseEmail, userEmail: string): string {
  const params = new URLSearchParams({
    subject: emailItem.subject,
    body: emailItem.body,
    ...(userEmail ? { cc: userEmail } : {}),
  });
  return `mailto:${encodeURIComponent(emailItem.contactEmail)}?${params.toString()}`;
}

export function ChaseForMe({ analysis, protocolText, prefetchedEmails, prefetchedLoading }: ChaseForMeProps) {
  const [loading, setLoading] = useState(prefetchedLoading ?? (prefetchedEmails === undefined));
  const [options, setOptions] = useState<ChaseEmail[]>(prefetchedEmails ?? []);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(
    prefetchedEmails && prefetchedEmails.length > 0 ? prefetchedEmails[0].id : null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");

  // Sync prefetched data when it arrives
  useEffect(() => {
    if (prefetchedEmails && prefetchedEmails.length > 0) {
      setOptions(prefetchedEmails);
      setLoading(false);
      if (!expandedId) setExpandedId(prefetchedEmails[0].id);
    }
  }, [prefetchedEmails]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (prefetchedLoading !== undefined) {
      setLoading(prefetchedLoading);
    }
  }, [prefetchedLoading]);

  // Fallback: fetch if no prefetched data provided
  useEffect(() => {
    if (prefetchedEmails !== undefined) return;
    let cancelled = false;

    async function fetchOptions() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/chase-for-me", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            protocolText,
            issues: analysis.issues,
            optimizations: analysis.optimizations,
            steps: analysis.steps,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Failed to generate email options");
        }
        if (!cancelled) {
          setOptions(data.emails);
          if (data.emails.length > 0) setExpandedId(data.emails[0].id);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Something went wrong");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchOptions();
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const copyDraft = async (emailItem: ChaseEmail) => {
    const ccLine = senderEmail ? `CC: ${senderEmail}\n` : "";
    await navigator.clipboard.writeText(
      `To: ${emailItem.contactEmail}\n${ccLine}Subject: ${emailItem.subject}\n\n${emailItem.body}`
    );
    setCopiedId(emailItem.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (loading) {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-3 text-slate-500 py-2">
          <Loader2 className="w-5 h-5 animate-spin text-violet-500 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-slate-700">Identifying who to contact…</p>
            <p className="text-xs text-slate-500">Matching reagents to manufacturers and drafting targeted questions.</p>
          </div>
        </div>
        {/* Skeleton cards */}
        {Array.from({ length: 5 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-slate-200 flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 bg-slate-200 rounded w-1/3" />
                <div className="h-3 bg-slate-100 rounded w-2/3" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card className="text-center py-10">
        <AlertTriangle className="w-10 h-10 text-red-400 mx-auto mb-3" />
        <p className="font-medium text-slate-800">Could not generate email options</p>
        <p className="text-sm text-slate-500 mt-1">{error}</p>
      </Card>
    );
  }

  if (options.length === 0) {
    return (
      <Card className="text-center py-10">
        <Mail className="w-10 h-10 text-slate-300 mx-auto mb-3" />
        <p className="font-medium text-slate-800">No emails generated</p>
        <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
          The AI could not identify enough context to draft supplier emails. Try re-running the analysis with a more detailed protocol.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <p className="text-sm text-slate-600">
          <span className="font-semibold text-slate-900">{options.length}</span> email options generated. Click any to preview the draft, then open in your email client to send.
        </p>
      </div>

      {/* Sender details (shared across all) */}
      <Card>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Your details (optional — for sign-off and CC)</p>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            placeholder="Your name (e.g. Dr Jane Smith)"
            className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
          />
          <input
            type="email"
            value={senderEmail}
            onChange={(e) => setSenderEmail(e.target.value)}
            placeholder="Your email (to be CC'd)"
            className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
          />
        </div>
      </Card>

      {/* Option cards */}
      <div className="space-y-2">
        {options.map((emailItem, idx) => {
          const isExpanded = expandedId === emailItem.id;
          return (
            <Card key={emailItem.id}>
              {/* Clickable header */}
              <button
                className="w-full flex items-center gap-3 text-left"
                onClick={() => setExpandedId(isExpanded ? null : emailItem.id)}
              >
                {/* Index + severity icon */}
                <div className="flex flex-col items-center gap-1 flex-shrink-0">
                  <span className="text-xs font-bold text-slate-400 leading-none">{idx + 1}</span>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${SEVERITY_BG[emailItem.severity] ?? "bg-slate-100"}`}>
                    {SEVERITY_ICON[emailItem.severity] ?? <Building2 className="w-4 h-4 text-slate-500" />}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-slate-800">{emailItem.supplier}</span>
                    <Badge
                      variant={
                        emailItem.severity === "critical" ? "error"
                        : emailItem.severity === "warning" || emailItem.severity === "optimization" ? "warning"
                        : "info"
                      }
                    >
                      {emailItem.severity}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">{emailItem.contactEmail}</p>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">{emailItem.issueSummary}</p>
                </div>

                <div className="flex-shrink-0 ml-2">
                  {isExpanded
                    ? <ChevronUp className="w-4 h-4 text-slate-400" />
                    : <ChevronDown className="w-4 h-4 text-slate-400" />
                  }
                </div>
              </button>

              {/* Expanded email preview */}
              {isExpanded && (
                <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-xs font-medium text-slate-500 mb-1">Subject</p>
                    <p className="text-sm text-slate-800 bg-slate-50 rounded-md px-3 py-2">
                      {emailItem.subject}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500 mb-1">Email body</p>
                    <textarea
                      readOnly
                      value={emailItem.body}
                      rows={Math.min(Math.max(emailItem.body.split("\n").length + 1, 3), 20)}
                      className="w-full text-sm text-slate-700 bg-slate-50 rounded-md px-3 py-2 resize-none border border-slate-200 focus:outline-none font-mono leading-relaxed"
                    />
                  </div>
                  <div className="flex gap-2 justify-end flex-wrap">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => copyDraft(emailItem)}
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {copiedId === emailItem.id ? "Copied!" : "Copy"}
                    </Button>
                    <a
                      href={buildMailtoLink(emailItem, senderEmail)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button size="sm">
                        <ExternalLink className="w-3.5 h-3.5" />
                        Open in email client
                      </Button>
                    </a>
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
