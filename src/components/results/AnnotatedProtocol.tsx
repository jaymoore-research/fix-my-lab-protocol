"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  AlertTriangle,
  Info,
  Lightbulb,
  CheckCircle,
  XCircle,
  CheckCheck,
  MinusCircle,
} from "lucide-react";
import type { ProtocolIssue, ProtocolOptimization, TextAnnotation } from "@/types/analysis";
import { buildAnnotations, segmentText } from "@/lib/utils/textAnnotations";

interface AnnotatedProtocolProps {
  protocolText: string;
  issues: ProtocolIssue[];
  optimizations: ProtocolOptimization[];
}

type AnnotationState = "pending" | "accepted" | "ignored";

// TextAnnotation extended with a stable originalIdx for cross-referencing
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

/** Find excerpt in text, exact then case-insensitive. */
function findIn(text: string, excerpt: string): number {
  const i = text.indexOf(excerpt);
  if (i !== -1) return i;
  return text.toLowerCase().indexOf(excerpt.toLowerCase());
}

/* ── Line-aware document rendering ───────────────────────────── */

type LineType = "blank" | "heading" | "step" | "bullet" | "text";

interface DocLinePart {
  text: string;
  annotation?: IndexedAnnotation;
}

interface DocLine {
  parts: DocLinePart[];
  type: LineType;
  rawText: string;
}

function detectLineType(text: string): LineType {
  const t = text.trim();
  if (!t) return "blank";
  // Numbered step: "1.", "2)", "Step 1:", etc.
  if (/^(\d+[\.\)]\s|\bstep\s*\d+)/i.test(t)) return "step";
  // Bullet: -, *, •, –
  if (/^[-*•–]\s/.test(t)) return "bullet";
  // Heading: ALL CAPS short line, or short line ending with colon
  if (
    (t === t.toUpperCase() && t.length > 2 && /[A-Z]/.test(t)) ||
    (t.endsWith(":") && t.length < 80 && !/^\d/.test(t))
  )
    return "heading";
  return "text";
}

function buildDocLines(segs: { text: string; annotation?: unknown }[]): DocLine[] {
  const lines: DocLine[] = [];
  let currentParts: DocLinePart[] = [];

  const pushLine = () => {
    const rawText = currentParts.map((p) => p.text).join("");
    lines.push({ parts: currentParts, type: detectLineType(rawText), rawText });
    currentParts = [];
  };

  for (const seg of segs) {
    const ann = seg.annotation as IndexedAnnotation | undefined;
    const textParts = seg.text.split("\n");
    textParts.forEach((part, i) => {
      if (i > 0) pushLine();
      if (part) currentParts.push({ text: part, annotation: ann });
    });
  }

  pushLine();
  return lines;
}

export function AnnotatedProtocol({ protocolText, issues, optimizations }: AnnotatedProtocolProps) {
  const [workingText, setWorkingText] = useState(protocolText);
  const [states, setStates] = useState<Record<number, AnnotationState>>({});
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const docRef = useRef<HTMLDivElement>(null);
  const spanRefs = useRef<Map<number, HTMLElement>>(new Map());
  const cardRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  // Reset when a new protocol is loaded
  useEffect(() => {
    setWorkingText(protocolText);
    setStates({});
    setActiveIdx(null);
    spanRefs.current.clear();
  }, [protocolText]);

  // ── Sidebar source: computed once from original text ──────────
  const allAnnotations = useMemo<IndexedAnnotation[]>(
    () =>
      buildAnnotations(protocolText, issues, optimizations).map((ann, i) => ({
        ...ann,
        originalIdx: i,
      })),
    [protocolText, issues, optimizations]
  );

  // Stable excerpts keyed by originalIdx (text in the ORIGINAL protocol for each annotation)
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

  // ── Document source: re-matched against workingText, pending only ──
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

  // ── Segments for rendering the document text ─────────────────
  const segments = useMemo(
    () => segmentText(workingText, docAnnotations),
    [workingText, docAnnotations]
  );

  // ── Accept handler ────────────────────────────────────────────
  const handleAccept = (originalIdx: number) => {
    const ann = allAnnotations[originalIdx];
    if (ann.replacement) {
      const excerpt = excerpts[originalIdx];
      const pos = findIn(workingText, excerpt);
      if (pos !== -1) {
        setWorkingText(
          (prev) => prev.slice(0, pos) + ann.replacement! + prev.slice(pos + excerpt.length)
        );
      }
    }
    setStates((prev) => ({ ...prev, [originalIdx]: "accepted" }));
    setActiveIdx(null);
  };

  // ── Ignore handler ────────────────────────────────────────────
  const handleIgnore = (originalIdx: number) => {
    setStates((prev) => ({ ...prev, [originalIdx]: "ignored" }));
    setActiveIdx(null);
  };

  // ── Scroll document to annotation span ────────────────────────
  const scrollDocToAnnotation = (originalIdx: number) => {
    const span = spanRefs.current.get(originalIdx);
    const doc = docRef.current;
    if (!span || !doc) return;
    const docRect = doc.getBoundingClientRect();
    const spanRect = span.getBoundingClientRect();
    doc.scrollTo({
      top: doc.scrollTop + spanRect.top - docRect.top - 120,
      behavior: "smooth",
    });
  };

  // ── Scroll sidebar card into view ─────────────────────────────
  const scrollSidebarToCard = (originalIdx: number) => {
    cardRefs.current.get(originalIdx)?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  };

  /* ── Counts for status bar ────────────────────────────────────── */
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
            {/* Toolbar */}
            <div className="px-6 py-2.5 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-slate-300" />
                <div className="w-3 h-3 rounded-full bg-slate-300" />
                <div className="w-3 h-3 rounded-full bg-slate-300" />
              </div>
              <span className="text-xs text-slate-400 ml-2 font-medium tracking-wide uppercase">
                Protocol — Review Mode
              </span>
            </div>

            {/* Document body */}
            <div
              ref={docRef}
              className="px-10 py-10 max-h-[70vh] overflow-y-auto font-serif text-[15px] leading-[1.9] text-slate-700"
            >
              {buildDocLines(segments).map((line, li) => {
                /* Blank line → vertical gap */
                if (line.type === "blank") {
                  return <div key={li} className="h-3" />;
                }

                /* Render inline parts (plain or annotated) */
                const inlineParts = line.parts.map((part, pi) => {
                  if (!part.annotation) {
                    return <React.Fragment key={pi}>{part.text}</React.Fragment>;
                  }

                  const ann = part.annotation;
                  const { originalIdx } = ann;
                  const annState = states[originalIdx] ?? "pending";
                  const isActive = activeIdx === originalIdx;
                  const colorClass = isActive
                    ? HIGHLIGHT_ACTIVE[ann.severity]
                    : annState === "accepted"
                    ? "bg-green-100 border-b-2 border-green-400"
                    : HIGHLIGHT[ann.severity];

                  return (
                    <span
                      key={pi}
                      ref={(el) => {
                        if (el) spanRefs.current.set(originalIdx, el);
                        else spanRefs.current.delete(originalIdx);
                      }}
                      className={`relative rounded-sm px-0.5 cursor-pointer transition-colors ${colorClass}`}
                      onClick={() => {
                        const next = activeIdx === originalIdx ? null : originalIdx;
                        setActiveIdx(next);
                        if (next !== null) scrollSidebarToCard(next);
                      }}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          const next = activeIdx === originalIdx ? null : originalIdx;
                          setActiveIdx(next);
                          if (next !== null) scrollSidebarToCard(next);
                        }
                      }}
                    >
                      {part.text}
                      <sup
                        className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[9px] font-bold leading-none ml-0.5 -translate-y-0.5 ${
                          annState === "accepted" ? "bg-green-500 text-white" : BADGE_COLOR[ann.severity]
                        }`}
                      >
                        {originalIdx + 1}
                      </sup>
                    </span>
                  );
                });

                /* Heading */
                if (line.type === "heading") {
                  return (
                    <div
                      key={li}
                      className="text-base font-bold text-slate-900 mt-7 mb-2 font-sans tracking-wide border-b border-slate-200 pb-1"
                    >
                      {inlineParts}
                    </div>
                  );
                }

                /* Numbered step — strip leading "N." or "N)" prefix from first plain part */
                if (line.type === "step") {
                  const stepNum = (line.rawText.match(/^(\d+)/) || [])[1] ?? "·";
                  const strippedParts = inlineParts.map((node, pi) => {
                    if (pi === 0 && line.parts[0] && !line.parts[0].annotation) {
                      const stripped = line.parts[0].text.replace(/^\d+[\.\)]\s*/, "");
                      return <React.Fragment key={pi}>{stripped}</React.Fragment>;
                    }
                    return node;
                  });
                  return (
                    <div key={li} className="flex items-baseline gap-3 my-1.5">
                      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold flex items-center justify-center font-sans leading-none">
                        {stepNum}
                      </span>
                      <span className="flex-1">{strippedParts}</span>
                    </div>
                  );
                }

                /* Bullet — strip leading "- " or "* " from first plain part */
                if (line.type === "bullet") {
                  const strippedBullet = inlineParts.map((node, pi) => {
                    if (pi === 0 && line.parts[0] && !line.parts[0].annotation) {
                      const stripped = line.parts[0].text.replace(/^[-*•–]\s*/, "");
                      return <React.Fragment key={pi}>{stripped}</React.Fragment>;
                    }
                    return node;
                  });
                  return (
                    <div key={li} className="flex items-baseline gap-2 my-1 ml-4">
                      <span className="text-slate-400 flex-shrink-0 text-sm leading-none">•</span>
                      <span>{strippedBullet}</span>
                    </div>
                  );
                }

                /* Plain text paragraph line */
                return (
                  <div key={li} className="my-0.5">
                    {inlineParts}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Sidebar ───────────────────────────────────────── */}
        <div className="lg:w-80 xl:w-96 w-full flex-shrink-0 space-y-2 lg:max-h-[70vh] lg:overflow-y-auto lg:pr-1">
          {allAnnotations.map((ann) => {
            const { originalIdx } = ann;
            const annState = states[originalIdx] ?? "pending";
            const isActive = activeIdx === originalIdx;
            const originalExcerpt = excerpts[originalIdx];

            // For the diff: find the replacement from the working doc annotation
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
                  {/* Header */}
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

                  {/* Description */}
                  <p className="text-xs text-slate-700 leading-relaxed">{ann.description}</p>

                  {/* Fix / Impact */}
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    <span className="font-medium text-slate-600">
                      {ann.severity === "optimization" ? "Impact:" : "Fix:"}
                    </span>{" "}
                    {ann.suggestion}
                  </p>

                  {/* Diff — shown when card is active and pending */}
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

                  {/* Accept / Ignore buttons */}
                  {annState === "pending" && (
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAccept(originalIdx);
                        }}
                        className="flex-1 flex items-center justify-center gap-1 text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100 border border-green-200 rounded-md py-1.5 px-2 transition-colors"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        Accept
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleIgnore(originalIdx);
                        }}
                        className="flex-1 flex items-center justify-center gap-1 text-xs font-medium text-slate-500 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md py-1.5 px-2 transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Ignore
                      </button>
                    </div>
                  )}

                  {/* Undo */}
                  {annState !== "pending" && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        // For accepted+replaced, we can't easily un-replace the text.
                        // Just reset the visual state.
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

          {/* All resolved */}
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
