import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-guard";

interface RedditPost {
  data: {
    id: string;
    title: string;
    selftext: string;
    subreddit: string;
    permalink: string;
    score: number;
    num_comments: number;
    created_utc: number;
    url: string;
  };
}

interface RedditSearchResponse {
  data: {
    children: RedditPost[];
  };
}

export interface CommunityThread {
  id: string;
  title: string;
  snippet: string;
  subreddit: string;
  url: string;
  score: number;
  numComments: number;
  createdUtc: number;
  source: "reddit";
}

const LAB_SUBREDDITS = [
  "labrats",
  "biology",
  "biochemistry",
  "molecularbiology",
  "Wetlab",
  "protocols",
  "chemistry",
  "neuroscience",
  "genetics",
];

// Try multiple Reddit endpoints — some are more permissive from cloud IPs
const REDDIT_ENDPOINTS = [
  "https://old.reddit.com/search.json",
  "https://www.reddit.com/search.json",
];

export async function POST(request: NextRequest) {
  const denied = await requireAuth();
  if (denied) return denied;

  try {
    const body = await request.json();
    const { query, maxResults: rawMax = 6 } = body as {
      query: string;
      maxResults?: number;
    };
    const maxResults = Math.min(Math.max(1, Number(rawMax) || 6), 20);

    if (!query || typeof query !== "string") {
      return NextResponse.json(
        { success: false, error: "A search query string is required." },
        { status: 400 }
      );
    }

    // Build a subreddit-scoped search query
    const subredditFilter = LAB_SUBREDDITS.map((s) => `subreddit:${s}`).join(" OR ");
    const encodedQuery = encodeURIComponent(`(${query}) (${subredditFilter})`);

    let threads: CommunityThread[] = [];

    for (const baseUrl of REDDIT_ENDPOINTS) {
      const searchUrl = `${baseUrl}?q=${encodedQuery}&sort=relevance&limit=${maxResults}&type=link&raw_json=1`;

      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const res = await fetch(searchUrl, {
            headers: {
              "User-Agent": "Mozilla/5.0 (compatible; LabProtocolBot/1.0; +https://fix-my-lab-protocol.vercel.app)",
              "Accept": "application/json",
            },
            signal: AbortSignal.timeout(8_000),
          });

          if (res.status === 429 && attempt === 0) {
            await new Promise((r) => setTimeout(r, 2000));
            continue;
          }

          if (!res.ok) break;

          const data: RedditSearchResponse = await res.json();

          threads = data.data.children.map((post) => ({
            id: post.data.id,
            title: post.data.title,
            snippet: post.data.selftext
              ? post.data.selftext.slice(0, 200).trim() + (post.data.selftext.length > 200 ? "…" : "")
              : "",
            subreddit: post.data.subreddit,
            url: `https://www.reddit.com${post.data.permalink}`,
            score: post.data.score,
            numComments: post.data.num_comments,
            createdUtc: post.data.created_utc,
            source: "reddit",
          }));

          if (threads.length > 0) {
            return NextResponse.json({ success: true, threads });
          }
        } catch {
          // Timeout or network error — try next attempt/endpoint
        }
        break; // Don't retry on non-429 failures
      }
    }

    // If direct Reddit failed, try individual subreddit searches as fallback
    // (subreddit-specific endpoints are less likely to be blocked)
    if (threads.length === 0) {
      const topSubreddits = ["labrats", "biology", "biochemistry"];
      const fallbackQuery = encodeURIComponent(query);

      for (const sub of topSubreddits) {
        try {
          const subUrl = `https://www.reddit.com/r/${sub}/search.json?q=${fallbackQuery}&restrict_sr=on&sort=relevance&limit=${Math.ceil(maxResults / topSubreddits.length)}&raw_json=1`;
          const res = await fetch(subUrl, {
            headers: {
              "User-Agent": "Mozilla/5.0 (compatible; LabProtocolBot/1.0; +https://fix-my-lab-protocol.vercel.app)",
              "Accept": "application/json",
            },
            signal: AbortSignal.timeout(6_000),
          });

          if (!res.ok) continue;

          const data: RedditSearchResponse = await res.json();
          for (const post of data.data.children) {
            threads.push({
              id: post.data.id,
              title: post.data.title,
              snippet: post.data.selftext
                ? post.data.selftext.slice(0, 200).trim() + (post.data.selftext.length > 200 ? "…" : "")
                : "",
              subreddit: post.data.subreddit,
              url: `https://www.reddit.com${post.data.permalink}`,
              score: post.data.score,
              numComments: post.data.num_comments,
              createdUtc: post.data.created_utc,
              source: "reddit",
            });
          }
        } catch {
          // Skip failed subreddit
        }
      }

      // Sort by score and trim to maxResults
      threads.sort((a, b) => b.score - a.score);
      threads = threads.slice(0, maxResults);
    }

    return NextResponse.json({ success: true, threads });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "An unexpected error occurred.";
    console.error("search-community error:", message);
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
