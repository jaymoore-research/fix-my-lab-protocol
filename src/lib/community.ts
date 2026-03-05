/**
 * Server-side Reddit community search for lab protocol discussions.
 * Returns thread titles + snippets for use as context in analysis prompts.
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
];

export async function searchCommunity(query: string, maxResults = 6): Promise<CommunityInsight[]> {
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
          ? p.data.selftext.slice(0, 400).trim() + (p.data.selftext.length > 400 ? "..." : "")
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
