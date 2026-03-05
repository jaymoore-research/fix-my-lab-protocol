import type {
  ProtocolIssue,
  ProtocolOptimization,
  TextAnnotation,
} from "@/types/analysis";

export interface TextSegment {
  text: string;
  annotation?: TextAnnotation;
}

const SEVERITY_PRIORITY: Record<TextAnnotation["severity"], number> = {
  critical: 3,
  warning: 2,
  info: 1,
  optimization: 0,
};

/**
 * Build a sorted, non-overlapping list of annotations by finding each
 * excerpt in the original protocol text via exact (then case-insensitive) match.
 */
export function buildAnnotations(
  text: string,
  issues: ProtocolIssue[],
  optimizations: ProtocolOptimization[]
): TextAnnotation[] {
  const raw: TextAnnotation[] = [];

  for (const issue of issues) {
    if (!issue.excerpt) continue;
    const idx = findExcerpt(text, issue.excerpt);
    if (idx === -1) continue;
    raw.push({
      startIndex: idx,
      endIndex: idx + issue.excerpt.length,
      severity: issue.severity,
      description: issue.description,
      suggestion: issue.suggestion,
      replacement: issue.replacement ?? undefined,
    });
  }

  for (const opt of optimizations) {
    if (!opt.excerpt) continue;
    const idx = findExcerpt(text, opt.excerpt);
    if (idx === -1) continue;
    raw.push({
      startIndex: idx,
      endIndex: idx + opt.excerpt.length,
      severity: "optimization",
      description: opt.description,
      suggestion: opt.impact,
      replacement: opt.replacement ?? undefined,
    });
  }

  // Sort by start position, then by higher severity first
  raw.sort(
    (a, b) =>
      a.startIndex - b.startIndex ||
      SEVERITY_PRIORITY[b.severity] - SEVERITY_PRIORITY[a.severity]
  );

  // Remove overlaps – keep higher severity (already sorted by priority within same start)
  const resolved: TextAnnotation[] = [];
  for (const ann of raw) {
    const last = resolved[resolved.length - 1];
    if (last && ann.startIndex < last.endIndex) {
      // Overlapping – keep the one with higher severity
      if (SEVERITY_PRIORITY[ann.severity] > SEVERITY_PRIORITY[last.severity]) {
        resolved[resolved.length - 1] = ann;
      }
      // else skip ann
    } else {
      resolved.push(ann);
    }
  }

  return resolved;
}

/**
 * Split text into alternating plain / annotated segments.
 */
export function segmentText(
  text: string,
  annotations: TextAnnotation[]
): TextSegment[] {
  if (annotations.length === 0) {
    return [{ text }];
  }

  const segments: TextSegment[] = [];
  let cursor = 0;

  for (const ann of annotations) {
    if (ann.startIndex > cursor) {
      segments.push({ text: text.slice(cursor, ann.startIndex) });
    }
    segments.push({
      text: text.slice(ann.startIndex, ann.endIndex),
      annotation: ann,
    });
    cursor = ann.endIndex;
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor) });
  }

  return segments;
}

/** Try exact indexOf, then case-insensitive fallback. */
function findExcerpt(text: string, excerpt: string): number {
  const idx = text.indexOf(excerpt);
  if (idx !== -1) return idx;

  const lower = text.toLowerCase();
  const excerptLower = excerpt.toLowerCase();
  return lower.indexOf(excerptLower);
}
