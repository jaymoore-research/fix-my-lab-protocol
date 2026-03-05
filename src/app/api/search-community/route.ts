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

    const searchUrl = `https://www.reddit.com/search.json?q=${encodedQuery}&sort=relevance&limit=${maxResults}&type=link`;

    // Reddit occasionally rate-limits (429) — retry once after a short delay
    let res: Response | null = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      res = await fetch(searchUrl, {
        headers: {
          "User-Agent": "fix-my-lab-protocol/1.0 (protocol analysis tool)",
        },
        signal: AbortSignal.timeout(10_000),
      });
      if (res.ok) break;
      if (res.status === 429 && attempt === 0) {
        await new Promise((r) => setTimeout(r, 2000));
        continue;
      }
      break;
    }

    if (!res || !res.ok) {
      return NextResponse.json(
        { success: false, error: `Reddit search returned ${res?.status ?? "no response"}.` },
        { status: 502 }
      );
    }

    const data: RedditSearchResponse = await res.json();

    const threads: CommunityThread[] = data.data.children.map((post) => ({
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

    return NextResponse.json({ success: true, threads });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "An unexpected error occurred.";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
