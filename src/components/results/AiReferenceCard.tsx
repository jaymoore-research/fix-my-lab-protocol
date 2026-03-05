"use client";

import React, { useState, useEffect, useRef } from "react";
import { Loader2, ExternalLink, ChevronDown, ChevronUp, BookOpen, AlertTriangle, Plus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useProtocolContext } from "@/context/ProtocolContext";
import type { ProtocolReference } from "@/types/analysis";
import type { FetchedReference } from "@/app/api/fetch-reference/route";

interface AiReferenceCardProps {
  ref_: ProtocolReference;
  index: number;
}

function Skeleton() {
  return (
    <Card>
      <div className="animate-pulse space-y-3">
        <div className="flex items-start gap-3">
          <div className="w-4 h-4 rounded-full bg-slate-200 flex-shrink-0 mt-1" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-slate-200 rounded w-3/4" />
            <div className="h-3 bg-slate-100 rounded w-1/2" />
          </div>
        </div>
        <div className="h-16 bg-blue-50 rounded-lg" />
        <div className="space-y-1.5">
          <div className="h-3 bg-slate-100 rounded w-full" />
          <div className="h-3 bg-slate-100 rounded w-5/6" />
          <div className="h-3 bg-slate-100 rounded w-4/5" />
        </div>
      </div>
    </Card>
  );
}

export function AiReferenceCard({ ref_, index }: AiReferenceCardProps) {
  const [fetched, setFetched] = useState<FetchedReference | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [abstractExpanded, setAbstractExpanded] = useState(false);
  const hasFetched = useRef(false);
  const { addNote } = useProtocolContext();

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    const delay = index * 400;
    const timer = setTimeout(() => {
      fetch("/api/fetch-reference", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: ref_.title,
          searchQuery: ref_.searchQuery,
          relevance: ref_.relevance,
        }),
      })
        .then((r) => r.json())
        .then((data) => {
          if (data.success && data.reference) {
            setFetched(data.reference);
          } else {
            setError(data.error || "Not found");
          }
        })
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    }, delay);

    return () => clearTimeout(timer);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <Skeleton />;

  // Fallback: show original AI reference info with PubMed search link
  if (error || !fetched) {
    return (
      <Card>
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-amber-400 mt-1 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-800">{ref_.title}</p>
            <p className="text-xs text-slate-500 mt-0.5">{ref_.relevance}</p>
            {ref_.protocolExcerpt && (
              <div className="mt-2 bg-amber-50 border-l-2 border-amber-300 rounded-r px-3 py-2">
                <p className="text-xs text-amber-700 italic">&ldquo;{ref_.protocolExcerpt}&rdquo;</p>
              </div>
            )}
            {ref_.searchQuery && (
              <a
                href={`https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(ref_.searchQuery)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-600 hover:underline inline-flex items-center gap-1 mt-2"
              >
                Search PubMed
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      </Card>
    );
  }

  const authorLine = [
    fetched.authors.slice(0, 3).join(", "),
    fetched.authors.length > 3 ? "et al." : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Card>
      <div className="space-y-3">
        {/* Header: matched paper title */}
        <div className="flex items-start gap-3">
          <div className="w-7 h-7 rounded-md bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
            <BookOpen className="w-3.5 h-3.5 text-blue-600" />
          </div>
          <div className="flex-1 min-w-0">
            <a
              href={`https://pubmed.ncbi.nlm.nih.gov/${fetched.pmid}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-blue-700 hover:text-blue-900 hover:underline inline-flex items-start gap-1 group"
            >
              <span className="leading-snug">{fetched.paperTitle}</span>
              <ExternalLink className="w-3 h-3 mt-0.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
            </a>
            <p className="text-xs text-slate-500 mt-0.5">
              {authorLine}
              {authorLine && " — "}
              <span className="italic">{fetched.journal}</span>
              {" "}({fetched.pubDate})
            </p>
          </div>
        </div>

        {/* Why it's relevant */}
        <p className="text-xs text-slate-500 leading-relaxed pl-10">{ref_.relevance}</p>

        {/* Relevant excerpt — the money section */}
        {fetched.relevantExcerpt && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3">
            <p className="text-[10px] font-semibold text-blue-400 uppercase tracking-wider mb-1.5">
              Most relevant excerpt
            </p>
            <p className="text-sm text-blue-900 leading-relaxed italic">
              &ldquo;{fetched.relevantExcerpt}&rdquo;
            </p>
          </div>
        )}

        {/* Full abstract (collapsible) */}
        {fetched.abstract && (
          <div>
            <button
              onClick={() => setAbstractExpanded((v) => !v)}
              className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700 transition-colors"
            >
              {abstractExpanded ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
              {abstractExpanded ? "Hide" : "Show"} full abstract
            </button>
            {abstractExpanded && (
              <div className="mt-2 bg-slate-50 border border-slate-200 rounded-md px-3 py-2.5">
                <p className="text-xs text-slate-600 leading-relaxed">{fetched.abstract}</p>
              </div>
            )}
          </div>
        )}

        {/* Link row */}
        <div className="flex items-center gap-3 flex-wrap">
          <a
            href={`https://pubmed.ncbi.nlm.nih.gov/${fetched.pmid}/`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-blue-600 hover:underline inline-flex items-center gap-1"
          >
            PubMed
            <ExternalLink className="w-3 h-3" />
          </a>
          {fetched.doi && (
            <a
              href={`https://doi.org/${fetched.doi}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-600 hover:underline inline-flex items-center gap-1"
            >
              Full Text (DOI)
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
          <button
            onClick={() => {
              const citation = `${authorLine} "${fetched.paperTitle}" ${fetched.journal} (${fetched.pubDate}). PMID: ${fetched.pmid}`;
              addNote("literature", citation);
            }}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors"
          >
            <Plus className="w-3 h-3" />
            Add reference
          </button>
        </div>
      </div>
    </Card>
  );
}
