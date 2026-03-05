"use client";

import React from "react";

/**
 * Renders text with citation patterns turned into clickable hyperlinks.
 * Matches:
 *   (Author et al., 2021) → PubMed link
 *   (Author & Author, 2021) → PubMed link
 *   (Author, 2021) → PubMed link
 *   (r/labrats) → Reddit link
 *   manufacturer domain names → manufacturer URL
 */
export function LinkifiedText({
  text,
  sourceLinks,
  className,
}: {
  text: string;
  sourceLinks: Record<string, string>;
  className?: string;
}) {
  if (!text || Object.keys(sourceLinks).length === 0) {
    return <span className={className}>{text}</span>;
  }

  const parts: (string | React.ReactElement)[] = [];
  let remaining = text;
  let keyIndex = 0;

  // Build a regex that matches any known citation key in parentheses or standalone
  // We match: (key), key as standalone mention
  // Sort keys longest-first to avoid partial matches
  const keys = Object.keys(sourceLinks).sort((a, b) => b.length - a.length);

  while (remaining.length > 0) {
    let earliestIdx = Infinity;
    let matchedKey = "";
    let matchedFull = "";

    for (const key of keys) {
      // Try to find key wrapped in parentheses: (key)
      const parenIdx = remaining.indexOf(`(${key})`);
      if (parenIdx !== -1 && parenIdx < earliestIdx) {
        earliestIdx = parenIdx;
        matchedKey = key;
        matchedFull = `(${key})`;
      }
      // Also try standalone mention (for manufacturer domains like "thermofisher.com")
      const standaloneIdx = remaining.indexOf(key);
      if (standaloneIdx !== -1 && standaloneIdx < earliestIdx) {
        earliestIdx = standaloneIdx;
        matchedKey = key;
        matchedFull = key;
      }
    }

    if (earliestIdx === Infinity) {
      parts.push(remaining);
      break;
    }

    // Push text before the match
    if (earliestIdx > 0) {
      parts.push(remaining.slice(0, earliestIdx));
    }

    // Push the linked citation
    const url = sourceLinks[matchedKey];
    parts.push(
      <a
        key={`link-${keyIndex++}`}
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-600 hover:text-blue-800 underline decoration-blue-300 hover:decoration-blue-600 transition-colors"
        title={url}
      >
        {matchedFull}
      </a>
    );

    remaining = remaining.slice(earliestIdx + matchedFull.length);
  }

  return <span className={className}>{parts}</span>;
}
