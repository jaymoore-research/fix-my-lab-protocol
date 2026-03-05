"use client";

import React, { useState, useEffect, useRef } from "react";
import { ExternalLink, ChevronDown, ChevronUp, BookOpen, Plus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { HighlightedText } from "@/components/ui/HighlightedText";
import { useProtocolContext } from "@/context/ProtocolContext";
import type { LiteratureArticle } from "@/types/analysis";

interface PubMedCardProps {
  article: LiteratureArticle;
  hlTerms?: string[];
  protocolTitle?: string;
  index?: number;
}

export function PubMedCard({ article, hlTerms = [], protocolTitle, index = 0 }: PubMedCardProps) {
  const [excerpt, setExcerpt] = useState<string | null>(null);
  const [abstractExpanded, setAbstractExpanded] = useState(false);
  const hasFetched = useRef(false);
  const { addNote } = useProtocolContext();

  useEffect(() => {
    if (!article.abstract || hasFetched.current) return;
    hasFetched.current = true;

    const delay = index * 400;
    const timer = setTimeout(() => {
      const context = protocolTitle
        ? `${protocolTitle} lab protocol`
        : "lab protocol methods";

      fetch("/api/extract-excerpt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ abstract: article.abstract, context }),
      })
        .then((r) => r.json())
        .then((data) => {
          if (data.excerpt) setExcerpt(data.excerpt);
        })
        .catch(() => {/* silently ignore — abstract is still shown */});
    }, delay);

    return () => clearTimeout(timer);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const authorLine = [
    article.authors.slice(0, 3).join(", "),
    article.authors.length > 3 ? "et al." : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Card>
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-start gap-3">
          <div className="w-7 h-7 rounded-md bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
            <BookOpen className="w-3.5 h-3.5 text-blue-600" />
          </div>
          <div className="flex-1 min-w-0">
            <a
              href={`https://pubmed.ncbi.nlm.nih.gov/${article.pmid}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-blue-700 hover:text-blue-900 hover:underline inline-flex items-start gap-1 group"
            >
              <span className="leading-snug">
                <HighlightedText text={article.title} terms={hlTerms} />
              </span>
              <ExternalLink className="w-3 h-3 mt-0.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
            </a>
            <p className="text-xs text-slate-500 mt-0.5">
              {authorLine}
              {authorLine && " — "}
              <span className="italic">{article.journal}</span>
              {" "}({article.pubDate})
            </p>
          </div>
        </div>

        {/* Relevant excerpt */}
        {excerpt ? (
          <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3">
            <p className="text-[10px] font-semibold text-blue-400 uppercase tracking-wider mb-1.5">
              Most relevant excerpt
            </p>
            <p className="text-sm text-blue-900 leading-relaxed italic">
              &ldquo;{excerpt}&rdquo;
            </p>
          </div>
        ) : article.abstract ? (
          /* Show excerpt skeleton while loading, then fall through to abstract toggle */
          <div className="bg-blue-50 border border-blue-100 rounded-lg px-4 py-3 animate-pulse">
            <div className="h-2.5 bg-blue-200 rounded w-1/4 mb-2" />
            <div className="space-y-1.5">
              <div className="h-3 bg-blue-100 rounded w-full" />
              <div className="h-3 bg-blue-100 rounded w-5/6" />
            </div>
          </div>
        ) : null}

        {/* Full abstract (collapsible) */}
        {article.abstract && (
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
                <p className="text-xs text-slate-600 leading-relaxed">
                  <HighlightedText text={article.abstract} terms={hlTerms} />
                </p>
              </div>
            )}
          </div>
        )}

        {/* Link row */}
        <div className="flex items-center gap-3 flex-wrap">
          <a
            href={`https://pubmed.ncbi.nlm.nih.gov/${article.pmid}/`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-blue-600 hover:underline inline-flex items-center gap-1"
          >
            PubMed
            <ExternalLink className="w-3 h-3" />
          </a>
          {article.doi && (
            <a
              href={`https://doi.org/${article.doi}`}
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
              const citation = `${authorLine} "${article.title}" ${article.journal} (${article.pubDate}). PMID: ${article.pmid}`;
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
