/**
 * Server-side Reddit community search for lab protocol discussions.
 * Uses multiple search angles to find troubleshooting advice, tips, and warnings.
 */

interface RedditPost {
  data: {
    id: string;
    title: string;
    selftext: string;
    subreddit: string;
    permalink: string;
    score: number;
    num_comments: number;
  };
}

interface RedditSearchResponse {
  data: {
    children: RedditPost[];
  };
}

export interface CommunityInsight {
  title: string;
  snippet: string;
  subreddit: string;
  url: string;
  score: number;
}

const LAB_SUBREDDITS = [
  "labrats",
  "biology",
  "biochemistry",
  "molecularbiology",
  "Wetlab",
  "protocols",
  "genetics",
  "cellbiology",
];

async function searchReddit(query: string, maxResults = 4): Promise<CommunityInsight[]> {
  try {
    const subredditFilter = LAB_SUBREDDITS.map((s) => `subreddit:${s}`).join(" OR ");
    const encoded = encodeURIComponent(`(${query}) (${subredditFilter})`);
    const url = `https://old.reddit.com/search.json?q=${encoded}&sort=relevance&limit=${maxResults}&type=link&raw_json=1`;

    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; LabProtocolBot/1.0; +https://fix-my-lab-protocol.vercel.app)",
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(8_000),
    });

    if (!res.ok) return [];

    const data: RedditSearchResponse = await res.json();
    return data.data.children
      .filter((p) => p.data.selftext || p.data.num_comments > 2)
      .map((p) => ({
        title: p.data.title,
        snippet: p.data.selftext
          ? p.data.selftext.slice(0, 600).trim() + (p.data.selftext.length > 600 ? "..." : "")
          : "",
        subreddit: p.data.subreddit,
        url: `https://www.reddit.com${p.data.permalink}`,
        score: p.data.score,
      }));
  } catch {
    return [];
  }
}

/**
 * Generate multiple community search queries for different angles.
 */
export function buildCommunityQueries(info: {
  technique: string;
  kit: string;
  keyReagents: string[];
  organism?: string;
  criticalSteps?: string[];
}): string[] {
  const { technique, kit, keyReagents, organism, criticalSteps } = info;
  if (!technique) return [];

  const queries: string[] = [];

  // 1. General troubleshooting
  queries.push(`${technique} not working help`);

  // 2. Tips and advice
  queries.push(`${technique} tips advice protocol`);

  // 3. Kit-specific if applicable
  if (kit) {
    queries.push(`${kit} problems issues`);
  }

  // 4. Reagent-specific common issues (top 2 reagents)
  for (const reagent of keyReagents.slice(0, 2)) {
    queries.push(`${reagent} ${technique} problem`);
  }

  // 5. Organism/sample-specific advice
  if (organism) {
    queries.push(`${technique} ${organism} troubleshooting`);
  }

  // 6. Critical step-specific community experience
  if (criticalSteps && criticalSteps.length > 0) {
    queries.push(`${criticalSteps[0]} failed ${technique}`);
  }

  // 7. Yield / quality optimization
  queries.push(`${technique} low yield improve`);

  return queries;
}

/**
 * Run multiple community searches in parallel, deduplicate by thread ID,
 * and return sorted by score.
 */
export async function searchCommunityMultiStrategy(queries: string[]): Promise<CommunityInsight[]> {
  if (queries.length === 0) return [];

  const results = await Promise.all(
    queries.map((q) => searchReddit(q, 3))
  );

  // Deduplicate by URL
  const seen = new Set<string>();
  const unique = results.flat().filter((t) => {
    if (seen.has(t.url)) return false;
    seen.add(t.url);
    return true;
  });

  // Sort by score (most upvoted = most community-validated)
  unique.sort((a, b) => b.score - a.score);

  return unique.slice(0, 8);
}

/**
 * Format community threads as a compact context block for an LLM prompt.
 */
export function formatCommunityAsContext(threads: CommunityInsight[]): string {
  if (threads.length === 0) return "";
  return threads
    .map(
      (t) =>
        `(r/${t.subreddit}, ${t.score} upvotes) ${t.title}\n${t.snippet}`
    )
    .join("\n\n");
}
