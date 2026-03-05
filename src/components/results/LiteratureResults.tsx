"use client";

import { ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { LiteratureArticle } from "@/types/analysis";

interface LiteratureResultsProps {
  articles: LiteratureArticle[];
}

function truncateAuthors(authors: string[], max = 3): string {
  if (authors.length <= max) return authors.join(", ");
  return authors.slice(0, max).join(", ") + " et al.";
}

export function LiteratureResults({ articles }: LiteratureResultsProps) {
  if (articles.length === 0) {
    return (
      <p className="text-sm text-gray-500 py-2">
        No related literature found.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {articles.map((article) => (
        <Card key={article.pmid} className="p-4 space-y-2">
          <h4 className="text-sm font-semibold text-gray-900">
            {article.title}
          </h4>
          <p className="text-xs text-gray-500">
            {truncateAuthors(article.authors)} --{" "}
            <span className="italic">{article.journal}</span> ({article.pubDate})
          </p>
          {article.doi && (
            <a
              href={"https://doi.org/" + article.doi}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700 hover:underline"
            >
              <ExternalLink className="h-3 w-3" />
              DOI: {article.doi}
            </a>
          )}
        </Card>
      ))}
    </div>
  );
}
