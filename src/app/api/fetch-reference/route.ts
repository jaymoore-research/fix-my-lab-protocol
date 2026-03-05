import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { requireAuth } from "@/lib/api-guard";

interface FetchReferenceRequest {
  title: string;
  searchQuery?: string;
  relevance: string;
}

export interface FetchedReference {
  pmid: string;
  paperTitle: string;
  authors: string[];
  journal: string;
  pubDate: string;
  doi?: string;
  abstract: string;
  relevantExcerpt: string;
}

/* ── PubMed helpers ──────────────────────────────────────────── */

function parseAbstractFromXml(xml: string, pmid: string): string {
  const articleRegex = /<PubmedArticle>[\s\S]*?<\/PubmedArticle>/g;
  let match;
  while ((match = articleRegex.exec(xml)) !== null) {
    const block = match[0];
    const pmidMatch = block.match(/<PMID[^>]*>(\d+)<\/PMID>/);
    if (!pmidMatch || pmidMatch[1] !== pmid) continue;

    // Collect all AbstractText sections (structured abstracts have multiple)
    const texts: string[] = [];
    const textRegex = /<AbstractText[^>]*>([\s\S]*?)<\/AbstractText>/g;
    let t;
    while ((t = textRegex.exec(block)) !== null) {
      texts.push(t[1].replace(/<[^>]+>/g, "").trim());
    }
    if (texts.length) return texts.join(" ");
  }
  return "";
}

async function searchPubMed(query: string, ncbiKey?: string): Promise<string[]> {
  const key = ncbiKey ? `&api_key=${ncbiKey}` : "";
  const url = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&retmode=json&retmax=3&term=${encodeURIComponent(query)}${key}`;
  let res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) {
    await new Promise((r) => setTimeout(r, 1000));
    res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return [];
  }
  const data = await res.json();
  return data.esearchresult?.idlist ?? [];
}

async function fetchPubMedDetails(pmids: string[], ncbiKey?: string): Promise<{
  summaries: Record<string, { title: string; authors: { name: string }[]; fulljournalname: string; pubdate: string; elocationid?: string; articleids?: { idtype: string; value: string }[] }>;
  abstracts: Record<string, string>;
}> {
  const key = ncbiKey ? `&api_key=${ncbiKey}` : "";
  const idList = pmids.join(",");
  const [summaryRes, abstractRes] = await Promise.all([
    fetch(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&retmode=json&id=${idList}${key}`, { signal: AbortSignal.timeout(8000) }),
    fetch(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&rettype=abstract&retmode=xml&id=${idList}${key}`, { signal: AbortSignal.timeout(8000) }),
  ]);

  const summaryData = summaryRes.ok ? await summaryRes.json() : { result: {} };
  const abstracts: Record<string, string> = {};

  if (abstractRes.ok) {
    const xml = await abstractRes.text();
    for (const pmid of pmids) {
      const text = parseAbstractFromXml(xml, pmid);
      if (text) abstracts[pmid] = text;
    }
  }

  return { summaries: summaryData.result ?? {}, abstracts };
}

/* ── Claude excerpt extraction ───────────────────────────────── */

async function extractRelevantExcerpt(
  client: Anthropic,
  abstract: string,
  relevance: string
): Promise<string> {
  if (!abstract) return "";

  const message = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 300,
    messages: [
      {
        role: "user",
        content: `Here is a scientific abstract:

"${abstract}"

The reason this paper is relevant to our lab protocol is: "${relevance}"

Extract the 1–3 sentences from the abstract that are MOST directly relevant to this reason. Copy the sentences verbatim. Do not add any explanation or commentary — return only the extracted sentences.`,
      },
    ],
  });

  const content = message.content[0];
  return content.type === "text" ? content.text.trim() : "";
}

/* ── Route handler ───────────────────────────────────────────── */

export async function POST(request: NextRequest) {
  const denied = await requireAuth();
  if (denied) return denied;

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Anthropic API key not configured" }, { status: 500 });
  }

  let body: FetchReferenceRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { title, searchQuery, relevance } = body;
  if (!title) return NextResponse.json({ error: "title is required" }, { status: 400 });

  const ncbiKey = process.env.NCBI_API_KEY || undefined;

  try {
    // Search PubMed — prefer the searchQuery, fall back to the title
    const query = searchQuery || title;
    const pmids = await searchPubMed(query, ncbiKey);

    if (pmids.length === 0) {
      return NextResponse.json({ error: "No PubMed results found" }, { status: 404 });
    }

    // Take top result
    const pmid = pmids[0];
    const { summaries, abstracts } = await fetchPubMedDetails([pmid], ncbiKey);
    const summary = summaries[pmid];
    if (!summary) return NextResponse.json({ error: "Could not fetch article details" }, { status: 502 });

    const abstract = abstracts[pmid] ?? "";

    // Extract DOI
    let doi: string | undefined;
    const doiEntry = summary.articleids?.find((id) => id.idtype === "doi");
    if (doiEntry) doi = doiEntry.value;
    else if (summary.elocationid?.startsWith("doi:")) doi = summary.elocationid.replace(/^doi:\s*/, "");

    // Extract relevant excerpt using Claude (fast Haiku model)
    const client = new Anthropic({ apiKey });
    const relevantExcerpt = await extractRelevantExcerpt(client, abstract, relevance);

    const result: FetchedReference = {
      pmid,
      paperTitle: summary.title,
      authors: summary.authors?.map((a) => a.name) ?? [],
      journal: summary.fulljournalname,
      pubDate: summary.pubdate,
      ...(doi ? { doi } : {}),
      abstract,
      relevantExcerpt,
    };

    return NextResponse.json({ success: true, reference: result });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}
