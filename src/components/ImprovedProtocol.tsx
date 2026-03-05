"use client";

import React, { useState, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Download,
  FileText,
  FileDown,
  Copy,
  Check,
  Eye,
  GitCompareArrows,
  Share2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { exportToDocx, exportToPdf, copyToClipboard } from "@/lib/export";
import type { AnalysisResult } from "@/types/analysis";

interface Props {
  analysis: AnalysisResult;
  originalText: string;
  onShare?: () => void;
}

type ViewMode = "rich" | "changes";

interface AnnotatedSegment {
  text: string;
  type: "unchanged" | "removed" | "added";
}

function buildAnnotatedView(
  original: string,
  issues: AnalysisResult["issues"],
  optimizations: AnalysisResult["optimizations"]
): AnnotatedSegment[] {
  // Collect all excerpts with replacements
  const changes: { excerpt: string; replacement: string; severity: string }[] = [];
  for (const issue of issues) {
    if (issue.excerpt && issue.replacement) {
      changes.push({
        excerpt: issue.excerpt,
        replacement: issue.replacement,
        severity: issue.severity,
      });
    }
  }
  for (const opt of optimizations) {
    if (opt.excerpt && opt.replacement) {
      changes.push({
        excerpt: opt.excerpt,
        replacement: opt.replacement,
        severity: "optimization",
      });
    }
  }

  if (changes.length === 0) {
    return [{ text: original, type: "unchanged" }];
  }

  // Find all excerpt positions and sort by position
  const found: { start: number; end: number; excerpt: string; replacement: string }[] = [];
  for (const change of changes) {
    const idx = original.indexOf(change.excerpt);
    if (idx !== -1) {
      found.push({
        start: idx,
        end: idx + change.excerpt.length,
        excerpt: change.excerpt,
        replacement: change.replacement,
      });
    }
  }

  // Sort by start position and remove overlaps
  found.sort((a, b) => a.start - b.start);
  const filtered: typeof found = [];
  for (const f of found) {
    const last = filtered[filtered.length - 1];
    if (!last || f.start >= last.end) {
      filtered.push(f);
    }
  }

  const segments: AnnotatedSegment[] = [];
  let cursor = 0;

  for (const f of filtered) {
    if (f.start > cursor) {
      segments.push({ text: original.slice(cursor, f.start), type: "unchanged" });
    }
    segments.push({ text: f.excerpt, type: "removed" });
    segments.push({ text: f.replacement, type: "added" });
    cursor = f.end;
  }

  if (cursor < original.length) {
    segments.push({ text: original.slice(cursor), type: "unchanged" });
  }

  return segments;
}

const markdownComponents = {
  h1: ({ children }: { children?: React.ReactNode }) => (
    <h1 className="text-xl font-bold text-slate-900 border-b border-slate-200 pb-2 mb-4 mt-2 font-sans">
      {children}
    </h1>
  ),
  h2: ({ children }: { children?: React.ReactNode }) => (
    <h2 className="text-lg font-semibold text-slate-800 mt-7 mb-3 font-sans">
      {children}
    </h2>
  ),
  h3: ({ children }: { children?: React.ReactNode }) => (
    <h3 className="text-base font-semibold text-slate-800 mt-5 mb-2 font-sans">
      {children}
    </h3>
  ),
  p: ({ children }: { children?: React.ReactNode }) => (
    <p className="my-2 leading-7">{children}</p>
  ),
  ul: ({ children }: { children?: React.ReactNode }) => (
    <ul className="my-2 ml-5 list-disc space-y-1 marker:text-slate-400">{children}</ul>
  ),
  ol: ({ children }: { children?: React.ReactNode }) => (
    <ol className="my-2 ml-5 list-decimal space-y-1 marker:text-slate-500 marker:font-semibold">{children}</ol>
  ),
  li: ({ children }: { children?: React.ReactNode }) => (
    <li className="pl-1 leading-7">{children}</li>
  ),
  strong: ({ children }: { children?: React.ReactNode }) => (
    <strong className="font-semibold text-slate-900">{children}</strong>
  ),
  em: ({ children }: { children?: React.ReactNode }) => (
    <em className="italic text-slate-600">{children}</em>
  ),
  table: ({ children }: { children?: React.ReactNode }) => (
    <div className="my-4 overflow-x-auto rounded-lg border border-slate-200">
      <table className="w-full text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }: { children?: React.ReactNode }) => (
    <thead className="bg-slate-50 border-b border-slate-200">{children}</thead>
  ),
  th: ({ children }: { children?: React.ReactNode }) => (
    <th className="px-3 py-2 text-left font-semibold text-slate-700 text-xs uppercase tracking-wider font-sans">
      {children}
    </th>
  ),
  td: ({ children }: { children?: React.ReactNode }) => (
    <td className="px-3 py-2 border-b border-slate-100 text-slate-600">{children}</td>
  ),
  hr: () => <hr className="my-6 border-slate-200" />,
  blockquote: ({ children }: { children?: React.ReactNode }) => (
    <blockquote className="my-3 border-l-4 border-blue-300 bg-blue-50 pl-4 py-2 text-slate-600 italic rounded-r">
      {children}
    </blockquote>
  ),
  code: ({ children }: { children?: React.ReactNode }) => (
    <code className="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded text-[13px] font-mono">
      {children}
    </code>
  ),
};

/** Highlight replacement text within rendered markdown by splitting text nodes */
function highlightText(
  text: string,
  replacements: string[],
  className: string
): React.ReactNode {
  if (replacements.length === 0) return text;

  // Find all replacement matches in this text
  const matches: { start: number; end: number }[] = [];
  for (const rep of replacements) {
    let searchFrom = 0;
    while (searchFrom < text.length) {
      const idx = text.indexOf(rep, searchFrom);
      if (idx === -1) break;
      matches.push({ start: idx, end: idx + rep.length });
      searchFrom = idx + rep.length;
    }
  }

  if (matches.length === 0) return text;

  // Sort and deduplicate overlapping matches
  matches.sort((a, b) => a.start - b.start);
  const merged: typeof matches = [];
  for (const m of matches) {
    const last = merged[merged.length - 1];
    if (last && m.start <= last.end) {
      last.end = Math.max(last.end, m.end);
    } else {
      merged.push({ ...m });
    }
  }

  const parts: React.ReactNode[] = [];
  let cursor = 0;
  for (let i = 0; i < merged.length; i++) {
    const m = merged[i];
    if (m.start > cursor) {
      parts.push(text.slice(cursor, m.start));
    }
    parts.push(
      <mark key={i} className={className}>
        {text.slice(m.start, m.end)}
      </mark>
    );
    cursor = m.end;
  }
  if (cursor < text.length) {
    parts.push(text.slice(cursor));
  }
  return <>{parts}</>;
}

/** Wrap children to highlight replacement strings within text nodes */
function wrapWithHighlights(
  children: React.ReactNode,
  replacements: string[],
  className: string
): React.ReactNode {
  if (replacements.length === 0) return children;
  return React.Children.map(children, (child) => {
    if (typeof child === "string") {
      return highlightText(child, replacements, className);
    }
    return child;
  });
}

/** Build markdown components that highlight replacement text inline */
function changesMarkdownComponents(replacements: string[]) {
  const hl = "bg-green-100 text-green-800 rounded px-0.5";
  return {
    ...markdownComponents,
    p: ({ children }: { children?: React.ReactNode }) => (
      <p className="my-2 leading-7">{wrapWithHighlights(children, replacements, hl)}</p>
    ),
    li: ({ children }: { children?: React.ReactNode }) => (
      <li className="pl-1 leading-7">{wrapWithHighlights(children, replacements, hl)}</li>
    ),
    td: ({ children }: { children?: React.ReactNode }) => (
      <td className="px-3 py-2 border-b border-slate-100 text-slate-600">
        {wrapWithHighlights(children, replacements, hl)}
      </td>
    ),
    strong: ({ children }: { children?: React.ReactNode }) => (
      <strong className="font-semibold text-slate-900">
        {wrapWithHighlights(children, replacements, hl)}
      </strong>
    ),
  };
}

export default function ImprovedProtocol({ analysis, originalText, onShare }: Props) {
  const [viewMode, setViewMode] = useState<ViewMode>("rich");
  const [copied, setCopied] = useState(false);

  const annotated = useMemo(
    () => buildAnnotatedView(originalText, analysis.issues, analysis.optimizations),
    [originalText, analysis.issues, analysis.optimizations]
  );

  const hasChanges = annotated.some((s) => s.type !== "unchanged");

  // Collect all replacement strings for highlighting in the Changes view
  const changeReplacements = useMemo(() => {
    const reps: string[] = [];
    for (const issue of analysis.issues) {
      if (issue.replacement) reps.push(issue.replacement);
    }
    for (const opt of analysis.optimizations) {
      if (opt.replacement) reps.push(opt.replacement);
    }
    // Sort longest first so longer matches take priority
    return reps.sort((a, b) => b.length - a.length);
  }, [analysis.issues, analysis.optimizations]);

  const handleCopy = async () => {
    await copyToClipboard(analysis.improvedProtocol);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <Card className="p-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* View toggles */}
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
            <button
              onClick={() => setViewMode("rich")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                viewMode === "rich"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Improved
            </button>
            {hasChanges && (
              <button
                onClick={() => setViewMode("changes")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  viewMode === "changes"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <GitCompareArrows className="w-3.5 h-3.5" />
                Changes
              </button>
            )}
          </div>

          {/* Export buttons */}
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleCopy}
            >
              {copied ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copied ? "Copied" : "Copy"}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => exportToDocx(analysis.improvedProtocol, analysis.protocolTitle)}
            >
              <FileText className="w-3.5 h-3.5" />
              Word
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => exportToPdf(analysis.improvedProtocol, analysis.protocolTitle)}
            >
              <FileDown className="w-3.5 h-3.5" />
              PDF
            </Button>
            {onShare && (
              <Button variant="secondary" size="sm" onClick={onShare}>
                <Share2 className="w-3.5 h-3.5" />
                Share
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Content */}
      {viewMode === "rich" && (
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          {/* Document header bar */}
          <div className="px-8 py-3 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-slate-300" />
              <div className="w-3 h-3 rounded-full bg-slate-300" />
              <div className="w-3 h-3 rounded-full bg-slate-300" />
            </div>
            <span className="text-xs text-slate-400 ml-2 font-medium tracking-wide uppercase">
              Improved Protocol
            </span>
          </div>

          {/* Document body */}
          <div className="px-10 py-10 max-h-[70vh] overflow-y-auto font-serif text-[15px] leading-8 text-slate-700">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={markdownComponents}
            >
              {analysis.improvedProtocol}
            </ReactMarkdown>
          </div>
        </div>
      )}

      {viewMode === "changes" && (
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          {/* Document header bar */}
          <div className="px-8 py-3 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-slate-300" />
              <div className="w-3 h-3 rounded-full bg-slate-300" />
              <div className="w-3 h-3 rounded-full bg-slate-300" />
            </div>
            <span className="text-xs text-slate-400 ml-2 font-medium tracking-wide uppercase">
              Track Changes
            </span>
          </div>

          {/* Document body */}
          <div className="px-10 py-10 max-h-[70vh] overflow-y-auto font-serif text-[15px] leading-8 text-slate-700">
            <div className="mb-4 flex items-center gap-4 text-xs text-slate-500 font-sans">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-red-100 border border-red-200" />
                Original (removed)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-green-100 border border-green-200" />
                Improved (added)
              </span>
            </div>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={changesMarkdownComponents(changeReplacements)}
            >
              {analysis.improvedProtocol}
            </ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
}
