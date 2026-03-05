"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  AlertTriangle,
  Info,
  Lightbulb,
  CheckCircle,
  XCircle,
  CheckCheck,
  MinusCircle,
  Pencil,
  Eye,
} from "lucide-react";
import type { ProtocolIssue, ProtocolOptimization, TextAnnotation } from "@/types/analysis";
import { buildAnnotations } from "@/lib/utils/textAnnotations";
import { LinkifiedText } from "@/components/ui/LinkifiedText";

interface AnnotatedProtocolProps {
  protocolText: string;
  improvedText?: string; // accepted but not used for document base (excerpts don't survive rewriting)
  issues: ProtocolIssue[];
  optimizations: ProtocolOptimization[];
  onWorkingTextChange?: (text: string) => void;
  sourceLinks?: Record<string, string>;
}

type AnnotationState = "pending" | "accepted" | "ignored";

type IndexedAnnotation = TextAnnotation & { originalIdx: number };

/* ── Colours ──────────────────────────────────────────────────── */
const HIGHLIGHT: Record<TextAnnotation["severity"], string> = {
  critical: "bg-red-100 border-b-2 border-red-400",
  warning: "bg-amber-100 border-b-2 border-amber-400",
  info: "bg-blue-100 border-b-2 border-blue-400",
  optimization: "bg-violet-100 border-b-2 border-violet-400",
};
const HIGHLIGHT_ACTIVE: Record<TextAnnotation["severity"], string> = {
  critical: "bg-red-200 border-b-2 border-red-500 ring-1 ring-red-400",
  warning: "bg-amber-200 border-b-2 border-amber-500 ring-1 ring-amber-400",
  info: "bg-blue-200 border-b-2 border-blue-500 ring-1 ring-blue-400",
  optimization: "bg-violet-200 border-b-2 border-violet-500 ring-1 ring-violet-400",
};
const BADGE_COLOR: Record<TextAnnotation["severity"], string> = {
  critical: "bg-red-500 text-white",
  warning: "bg-amber-500 text-white",
  info: "bg-blue-500 text-white",
  optimization: "bg-violet-500 text-white",
};
const CARD_BORDER: Record<TextAnnotation["severity"], string> = {
  critical: "border-l-4 border-l-red-500",
  warning: "border-l-4 border-l-amber-500",
  info: "border-l-4 border-l-blue-500",
  optimization: "border-l-4 border-l-violet-500",
};
const SEVERITY_ICON: Record<TextAnnotation["severity"], React.ReactNode> = {
  critical: <AlertTriangle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />,
  warning: <AlertTriangle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />,
  info: <Info className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />,
  optimization: <Lightbulb className="w-3.5 h-3.5 text-violet-500 flex-shrink-0" />,
};
const SEVERITY_LABEL: Record<TextAnnotation["severity"], string> = {
  critical: "Critical",
  warning: "Warning",
  info: "Info",
  optimization: "Suggestion",
};

/* ── Helpers ──────────────────────────────────────────────────── */

function findIn(text: string, excerpt: string): number {
  const i = text.indexOf(excerpt);
  if (i !== -1) return i;
  return text.toLowerCase().indexOf(excerpt.toLowerCase());
}

/**
 * Convert plain protocol text to simple markdown so ReactMarkdown can apply
 * heading/list structure. Text content of each line is preserved exactly so
 * annotation excerpt matching still works against the same strings.
 */
function plainToMarkdown(text: string): string {
  const lines = text.split("\n");
  const out: string[] = [];

  for (const line of lines) {
    const t = line.trim();
    // Blank
    if (!t) { out.push(""); continue; }
    // Already looks like a markdown heading
    if (t.startsWith("#")) { out.push(line); continue; }
    // Already a numbered or bullet markdown item
    if (/^(\d+[\.\)]\s|[-*•–]\s)/.test(t)) { out.push(line); continue; }
    // ALL CAPS short line → heading
    if (t === t.toUpperCase() && /[A-Z]/.test(t) && t.length > 2 && t.length < 80) {
      out.push(`## ${t}`); continue;
    }
    // Short line ending with colon (not starting with digit) → heading
    if (t.endsWith(":") && t.length < 80 && !/^\d/.test(t)) {
      out.push(`## ${t}`); continue;
    }
    // Numbered step patterns like "1. " "Step 1:" → keep, ReactMarkdown parses them as <ol>
    if (/^(step\s*\d+[\s:]|\d+[\.\)]\s)/i.test(t)) { out.push(line); continue; }
    // Everything else stays as-is (rendered as a paragraph by ReactMarkdown)
    out.push(line);
  }

  return out.join("\n");
}

/* ── Text-node annotation processor ──────────────────────────── */

interface ProcessCtx {
  states: Record<number, AnnotationState>;
  activeIdx: number | null;
  allAnnotations: IndexedAnnotation[];
  /** Maps originalIdx → excerpt string from workingText */
  docAnnotationExcerpts: Record<number, string>;
  spanRefs: React.MutableRefObject<Map<number, HTMLElement>>;
  cardRefs: React.MutableRefObject<Map<number, HTMLDivElement>>;
  setActiveIdx: (idx: number | null) => void;
}

function processText(text: string, ctx: ProcessCtx): React.ReactNode {
  const matches: { start: number; end: number; originalIdx: number }[] = [];

  for (const [idxStr, excerpt] of Object.entries(ctx.docAnnotationExcerpts)) {
    if (!excerpt) continue;
    const originalIdx = parseInt(idxStr, 10);
    let pos = text.indexOf(excerpt);
    if (pos === -1) pos = text.toLowerCase().indexOf(excerpt.toLowerCase());
    if (pos !== -1) matches.push({ start: pos, end: pos + excerpt.length, originalIdx });
  }

  if (matches.length === 0) return text;

  matches.sort((a, b) => a.start - b.start || a.originalIdx - b.originalIdx);
  const filtered: typeof matches = [];
  for (const m of matches) {
    const last = filtered[filtered.length - 1];
    if (!last || m.start >= last.end) filtered.push(m);
  }

  const parts: React.ReactNode[] = [];
  let cursor = 0;

  for (const m of filtered) {
    if (m.start > cursor) parts.push(text.slice(cursor, m.start));

    const ann = ctx.allAnnotations[m.originalIdx];
    if (ann) {
      const annState = ctx.states[m.originalIdx] ?? "pending";
      const isActive = ctx.activeIdx === m.originalIdx;
      const colorClass = isActive
        ? HIGHLIGHT_ACTIVE[ann.severity]
        : annState === "accepted"
        ? "bg-green-100 border-b-2 border-green-400"
        : HIGHLIGHT[ann.severity];

      parts.push(
        <span
          key={`ann-${m.originalIdx}`}
          ref={(el) => {
            if (el) ctx.spanRefs.current.set(m.originalIdx, el);
            else ctx.spanRefs.current.delete(m.originalIdx);
          }}
          className={`relative rounded-sm px-0.5 cursor-pointer transition-colors ${colorClass}`}
          onClick={() => {
            const next = ctx.activeIdx === m.originalIdx ? null : m.originalIdx;
            ctx.setActiveIdx(next);
            if (next !== null)
              ctx.cardRefs.current.get(next)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              const next = ctx.activeIdx === m.originalIdx ? null : m.originalIdx;
              ctx.setActiveIdx(next);
              if (next !== null)
                ctx.cardRefs.current.get(next)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }
          }}
        >
          {text.slice(m.start, m.end)}
          <sup
            className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[9px] font-bold leading-none ml-0.5 -translate-y-0.5 ${
              annState === "accepted" ? "bg-green-500 text-white" : BADGE_COLOR[ann.severity]
            }`}
          >
            {m.originalIdx + 1}
          </sup>
        </span>
      );
    }

    cursor = m.end;
  }

  if (cursor < text.length) parts.push(text.slice(cursor));
  if (parts.length === 1 && typeof parts[0] === "string") return parts[0];
  return <>{parts}</>;
}

function processChildren(children: React.ReactNode, ctx: ProcessCtx): React.ReactNode {
  if (typeof children === "string") return processText(children, ctx);
  if (Array.isArray(children)) {
    return children.map((child, i) => {
      if (typeof child === "string") {
        const result = processText(child, ctx);
        if (typeof result === "string") return result;
        return <React.Fragment key={i}>{result}</React.Fragment>;
      }
      return child;
    });
  }
  return children;
}

function buildMarkdownComponents(ctx: ProcessCtx) {
  const proc = (c: React.ReactNode) => processChildren(c, ctx);
  return {
    h1: ({ children }: { children?: React.ReactNode }) => (
      <h1 className="text-xl font-bold text-slate-900 border-b border-slate-200 pb-2 mb-4 mt-2 font-sans">
        {proc(children)}
      </h1>
    ),
    h2: ({ children }: { children?: React.ReactNode }) => (
      <h2 className="text-lg font-semibold text-slate-800 mt-7 mb-3 font-sans">{proc(children)}</h2>
    ),
    h3: ({ children }: { children?: React.ReactNode }) => (
      <h3 className="text-base font-semibold text-slate-800 mt-5 mb-2 font-sans">{proc(children)}</h3>
    ),
    p: ({ children }: { children?: React.ReactNode }) => (
      <p className="my-2 leading-7">{proc(children)}</p>
    ),
    ul: ({ children }: { children?: React.ReactNode }) => (
      <ul className="my-2 ml-5 list-disc space-y-1 marker:text-slate-400">{children}</ul>
    ),
    ol: ({ children }: { children?: React.ReactNode }) => (
      <ol className="my-2 ml-5 list-decimal space-y-1 marker:text-slate-500 marker:font-semibold">
        {children}
      </ol>
    ),
    li: ({ children }: { children?: React.ReactNode }) => (
      <li className="pl-1 leading-7">{proc(children)}</li>
    ),
    strong: ({ children }: { children?: React.ReactNode }) => (
      <strong className="font-semibold text-slate-900">{proc(children)}</strong>
    ),
    em: ({ children }: { children?: React.ReactNode }) => (
      <em className="italic text-slate-600">{proc(children)}</em>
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
        {proc(children)}
      </th>
    ),
    td: ({ children }: { children?: React.ReactNode }) => (
      <td className="px-3 py-2 border-b border-slate-100 text-slate-600">{proc(children)}</td>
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
}

/* ── Truncated text ───────────────────────────────────────────── */

function TruncatedText({ text, limit, className, sourceLinks }: { text: string; limit: number; className?: string; sourceLinks?: Record<string, string> }) {
  const [expanded, setExpanded] = useState(false);
  const displayText = expanded ? text : (text.length <= limit ? text : `${text.slice(0, limit).trimEnd()}…`);
  const content = sourceLinks && Object.keys(sourceLinks).length > 0
    ? <LinkifiedText text={displayText} sourceLinks={sourceLinks} />
    : displayText;
  if (text.length <= limit) return <p className={className}>{content}</p>;
  return (
    <p className={className}>
      {content}
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); setExpanded((v) => !v); }}
        className="ml-1 text-blue-500 hover:text-blue-700 font-medium"
      >
        {expanded ? "less" : "more"}
      </button>
    </p>
  );
}

/* ── Component ────────────────────────────────────────────────── */

export function AnnotatedProtocol({
  protocolText,
  issues,
  optimizations,
  onWorkingTextChange,
  sourceLinks,
}: AnnotatedProtocolProps) {
  // Always use protocolText as the base — annotation excerpts are matched against
  // the original text, so the improved protocol (which rewrites those phrases) cannot
  // be used as the document source without losing all highlights.
  const [workingText, setWorkingText] = useState(protocolText);
  const [states, setStates] = useState<Record<number, AnnotationState>>({});
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [editing, setEditing] = useState(false);

  const docRef = useRef<HTMLDivElement>(null);
  const spanRefs = useRef<Map<number, HTMLElement>>(new Map());
  const cardRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  useEffect(() => {
    setWorkingText(protocolText);
    setStates({});
    setActiveIdx(null);
    spanRefs.current.clear();
  }, [protocolText]);

  // Convert to simple markdown for structured display; text content is preserved
  // so annotation excerpt matching still works against the same strings.
  const markdownText = useMemo(() => plainToMarkdown(workingText), [workingText]);

  // ── Sidebar source ────────────────────────────────────────────
  const allAnnotations = useMemo<IndexedAnnotation[]>(
    () =>
      buildAnnotations(protocolText, issues, optimizations).map((ann, i) => ({
        ...ann,
        originalIdx: i,
      })),
    [protocolText, issues, optimizations]
  );

  const excerpts = useMemo<Record<number, string>>(
    () =>
      Object.fromEntries(
        allAnnotations.map((ann) => [
          ann.originalIdx,
          protocolText.slice(ann.startIndex, ann.endIndex),
        ])
      ),
    [allAnnotations, protocolText]
  );

  // ── Document annotations: re-matched against workingText ──────
  const docAnnotations = useMemo<IndexedAnnotation[]>(() => {
    const pending = allAnnotations.filter(
      (ann) => !states[ann.originalIdx] || states[ann.originalIdx] === "pending"
    );
    return pending
      .map((ann) => {
        const excerpt = excerpts[ann.originalIdx];
        const pos = findIn(workingText, excerpt);
        if (pos === -1) return null;
        return { ...ann, startIndex: pos, endIndex: pos + excerpt.length };
      })
      .filter((ann): ann is IndexedAnnotation => ann !== null);
  }, [allAnnotations, workingText, states, excerpts]);

  // Excerpt strings from workingText passed to the text-node processor
  const docAnnotationExcerpts = useMemo<Record<number, string>>(
    () =>
      Object.fromEntries(
        docAnnotations.map((ann) => [
          ann.originalIdx,
          workingText.slice(ann.startIndex, ann.endIndex),
        ])
      ),
    [docAnnotations, workingText]
  );

  // ── Accept handler ────────────────────────────────────────────
  const handleAccept = (originalIdx: number) => {
    const ann = allAnnotations[originalIdx];
    if (ann.replacement) {
      const excerpt = excerpts[originalIdx];
      const pos = findIn(workingText, excerpt);
      if (pos !== -1) {
        const newText = workingText.slice(0, pos) + ann.replacement! + workingText.slice(pos + excerpt.length);
        setWorkingText(newText);
        onWorkingTextChange?.(newText);
      }
    }
    setStates((prev) => ({ ...prev, [originalIdx]: "accepted" }));
    setActiveIdx(null);
  };

  const handleIgnore = (originalIdx: number) => {
    setStates((prev) => ({ ...prev, [originalIdx]: "ignored" }));
    setActiveIdx(null);
  };

  // ── Scroll to annotation span (scrolls page + inner pane) ─────
  const scrollDocToAnnotation = (originalIdx: number) => {
    const span = spanRefs.current.get(originalIdx);
    if (!span) return;
    span.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  // ── Markdown components ───────────────────────────────────────
  const markdownComponents = useMemo(
    () =>
      buildMarkdownComponents({
        states,
        activeIdx,
        allAnnotations,
        docAnnotationExcerpts,
        spanRefs,
        cardRefs,
        setActiveIdx,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [states, activeIdx, allAnnotations, docAnnotationExcerpts]
  );

  /* ── Counts ───────────────────────────────────────────────────── */
  const pendingCount = allAnnotations.filter(
    (a) => !states[a.originalIdx] || states[a.originalIdx] === "pending"
  ).length;
  const acceptedCount = allAnnotations.filter((a) => states[a.originalIdx] === "accepted").length;
  const ignoredCount = allAnnotations.filter((a) => states[a.originalIdx] === "ignored").length;

  if (allAnnotations.length === 0) {
    return (
      <div className="flex items-center justify-center py-16 text-center">
        <div>
          <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
          <p className="text-lg font-semibold text-slate-800">No annotations</p>
          <p className="text-slate-500 text-sm mt-1">No inline issues or suggestions to display.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* ── Status bar ────────────────────────────────────────── */}
      <div className="flex items-center gap-4 text-xs text-slate-500 flex-wrap">
        <span className="font-semibold text-slate-700">
          {allAnnotations.length} annotation{allAnnotations.length !== 1 ? "s" : ""}
        </span>
        {pendingCount > 0 && <span>{pendingCount} pending</span>}
        {acceptedCount > 0 && (
          <span className="flex items-center gap-1 text-green-600 font-medium">
            <CheckCheck className="w-3.5 h-3.5" /> {acceptedCount} accepted
          </span>
        )}
        {ignoredCount > 0 && (
          <span className="flex items-center gap-1 text-slate-400">
            <MinusCircle className="w-3.5 h-3.5" /> {ignoredCount} ignored
          </span>
        )}
        <div className="ml-auto flex items-center gap-3 flex-wrap">
          {(["critical", "warning", "info", "optimization"] as const)
            .filter((sev) => allAnnotations.some((a) => a.severity === sev))
            .map((sev) => (
              <span key={sev} className="flex items-center gap-1">
                <span
                  className={`inline-block w-2.5 h-2.5 rounded-sm border-b-2 ${
                    sev === "critical"
                      ? "bg-red-100 border-red-400"
                      : sev === "warning"
                      ? "bg-amber-100 border-amber-400"
                      : sev === "info"
                      ? "bg-blue-100 border-blue-400"
                      : "bg-violet-100 border-violet-400"
                  }`}
                />
                {SEVERITY_LABEL[sev]}
              </span>
            ))}
        </div>
      </div>

      {/* ── Two-column layout ─────────────────────────────────── */}
      <div className="flex gap-4 items-start lg:flex-row flex-col">
        {/* Document pane */}
        <div className="lg:flex-1 w-full min-w-0">
          <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
            <div className="px-6 py-2.5 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-slate-300" />
                <div className="w-3 h-3 rounded-full bg-slate-300" />
                <div className="w-3 h-3 rounded-full bg-slate-300" />
              </div>
              <span className="text-xs text-slate-400 ml-2 font-medium tracking-wide uppercase">
                Protocol — {editing ? "Edit Mode" : "Review Mode"}
              </span>
              <button
                type="button"
                onClick={() => setEditing((v) => !v)}
                className="ml-auto flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 bg-white border border-slate-200 rounded-md px-2.5 py-1 transition-colors"
              >
                {editing ? (
                  <><Eye className="w-3.5 h-3.5" /> Review</>
                ) : (
                  <><Pencil className="w-3.5 h-3.5" /> Edit</>
                )}
              </button>
            </div>

            {editing ? (
              <textarea
                value={workingText}
                onChange={(e) => {
                  setWorkingText(e.target.value);
                  onWorkingTextChange?.(e.target.value);
                }}
                className="w-full px-10 py-10 max-h-[70vh] min-h-[40vh] overflow-y-auto font-mono text-sm leading-relaxed text-slate-700 border-0 focus:outline-none focus:ring-0 resize-y"
              />
            ) : (
              <div
                ref={docRef}
                className="px-10 py-10 max-h-[70vh] overflow-y-auto font-serif text-[15px] leading-[1.9] text-slate-700"
              >
                <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                  {markdownText}
                </ReactMarkdown>
              </div>
            )}
          </div>
        </div>

        {/* ── Sidebar ───────────────────────────────────────── */}
        <div className="lg:w-80 xl:w-96 w-full flex-shrink-0 space-y-2 lg:max-h-[70vh] lg:overflow-y-auto lg:pr-1">
          {allAnnotations.map((ann) => {
            const { originalIdx } = ann;
            const annState = states[originalIdx] ?? "pending";
            const isActive = activeIdx === originalIdx;
            const originalExcerpt = excerpts[originalIdx];

            const docAnn = docAnnotations.find((d) => d.originalIdx === originalIdx);
            const currentText = docAnn
              ? workingText.slice(docAnn.startIndex, docAnn.endIndex)
              : originalExcerpt;

            return (
              <div
                key={originalIdx}
                ref={(el) => {
                  if (el) cardRefs.current.set(originalIdx, el);
                  else cardRefs.current.delete(originalIdx);
                }}
                className={`rounded-lg border bg-white transition-all ${CARD_BORDER[ann.severity]} ${
                  annState !== "pending"
                    ? "opacity-40"
                    : isActive
                    ? "shadow-md ring-1 ring-slate-300"
                    : "shadow-sm hover:shadow-md"
                } ${annState === "pending" ? "cursor-pointer" : ""}`}
                onClick={() => {
                  if (annState !== "pending") return;
                  const next = activeIdx === originalIdx ? null : originalIdx;
                  setActiveIdx(next);
                  if (next !== null) scrollDocToAnnotation(next);
                }}
              >
                <div className="p-3">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold flex-shrink-0 ${
                          annState === "accepted"
                            ? "bg-green-500 text-white"
                            : BADGE_COLOR[ann.severity]
                        }`}
                      >
                        {originalIdx + 1}
                      </span>
                      {SEVERITY_ICON[ann.severity]}
                      <span className="text-xs font-semibold text-slate-700">
                        {SEVERITY_LABEL[ann.severity]}
                      </span>
                    </div>
                    {annState === "accepted" && (
                      <span className="text-xs text-green-600 font-medium flex items-center gap-1 flex-shrink-0">
                        <CheckCheck className="w-3 h-3" /> Accepted
                      </span>
                    )}
                    {annState === "ignored" && (
                      <span className="text-xs text-slate-400 font-medium flex items-center gap-1 flex-shrink-0">
                        <MinusCircle className="w-3 h-3" /> Ignored
                      </span>
                    )}
                  </div>

                  <TruncatedText text={ann.description} limit={200} className="text-xs text-slate-700 leading-relaxed" sourceLinks={sourceLinks} />

                  <TruncatedText
                    text={`${ann.severity === "optimization" ? "Impact:" : "Fix:"} ${ann.suggestion}`}
                    limit={200}
                    className="text-xs text-slate-500 mt-1 leading-relaxed"
                    sourceLinks={sourceLinks}
                  />

                  {ann.replacement && isActive && annState === "pending" && (
                    <div className="mt-2 rounded bg-slate-50 border border-slate-200 p-2 font-mono text-[11px] space-y-1">
                      <div className="flex items-start gap-1.5">
                        <span className="text-red-500 font-bold select-none leading-4">−</span>
                        <span className="text-red-700 bg-red-50 px-1 rounded leading-4 line-through break-all">
                          {currentText}
                        </span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <span className="text-green-600 font-bold select-none leading-4">+</span>
                        <span className="text-green-700 bg-green-50 px-1 rounded leading-4 break-all">
                          {ann.replacement}
                        </span>
                      </div>
                    </div>
                  )}

                  {annState === "pending" && (
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleAccept(originalIdx); }}
                        className="flex-1 flex items-center justify-center gap-1 text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100 border border-green-200 rounded-md py-1.5 px-2 transition-colors"
                      >
                        <CheckCircle className="w-3.5 h-3.5" /> Accept
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleIgnore(originalIdx); }}
                        className="flex-1 flex items-center justify-center gap-1 text-xs font-medium text-slate-500 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md py-1.5 px-2 transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Ignore
                      </button>
                    </div>
                  )}

                  {annState !== "pending" && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setStates((prev) => {
                          const next = { ...prev };
                          delete next[originalIdx];
                          return next;
                        });
                      }}
                      className="mt-2 w-full text-xs text-slate-400 hover:text-slate-600 transition-colors text-center"
                    >
                      Undo
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {pendingCount === 0 && allAnnotations.length > 0 && (
            <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-center">
              <CheckCheck className="w-6 h-6 text-green-500 mx-auto mb-1.5" />
              <p className="text-sm font-semibold text-green-800">All annotations reviewed</p>
              <p className="text-xs text-green-600 mt-0.5">
                {acceptedCount} accepted · {ignoredCount} ignored
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
