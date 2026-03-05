import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-guard";

interface ESearchResult {
  esearchresult: {
    idlist: string[];
  };
}

interface ESummaryArticle {
  uid: string;
  title: string;
  authors: { name: string }[];
  fulljournalname: string;
  pubdate: string;
  elocationid?: string;
  articleids?: { idtype: string; value: string }[];
}

interface ESummaryResult {
  result: Record<string, ESummaryArticle> & { uids: string[] };
}

function parseAbstractsFromXml(xml: string): Record<string, string> {
  const abstracts: Record<string, string> = {};
  // Match each PubmedArticle block
  const articleRegex = /<PubmedArticle>[\s\S]*?<\/PubmedArticle>/g;
  let match;
  while ((match = articleRegex.exec(xml)) !== null) {
    const block = match[0];
    const pmidMatch = block.match(/<PMID[^>]*>(\d+)<\/PMID>/);
    const abstractMatch = block.match(/<AbstractText[^>]*>([\s\S]*?)<\/AbstractText>/);
    if (pmidMatch && abstractMatch) {
      // Strip any XML tags inside the abstract text
      abstracts[pmidMatch[1]] = abstractMatch[1].replace(/<[^>]+>/g, "").trim();
    }
  }
  return abstracts;
}

export async function POST(request: NextRequest) {
  const denied = await requireAuth();
  if (denied) return denied;

  try {
    const body = await request.json();
    const { query, maxResults: rawMax = 5 } = body as {
      query: string;
      maxResults?: number;
    };
    const maxResults = Math.min(Math.max(1, Number(rawMax) || 5), 20);

    if (!query || typeof query !== "string") {
      return NextResponse.json(
        { success: false, error: "A search query string is required." },
        { status: 400 }
      );
    }

    const encodedQuery = encodeURIComponent(query);

    // Step 1: Search for PMIDs
    const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&retmode=json&retmax=${maxResults}&term=${encodedQuery}`;
    const searchRes = await fetch(searchUrl, { signal: AbortSignal.timeout(10_000) });

    if (!searchRes.ok) {
      return NextResponse.json(
        { success: false, error: "Failed to search PubMed." },
        { status: 502 }
      );
    }

    const searchData: ESearchResult = await searchRes.json();
    const pmids = searchData.esearchresult.idlist;

    if (pmids.length === 0) {
      return NextResponse.json({ success: true, articles: [] });
    }

    // Step 2: Fetch summaries and abstracts in parallel
    const idList = pmids.join(",");
    const [summaryRes, abstractRes] = await Promise.all([
      fetch(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&retmode=json&id=${idList}`, { signal: AbortSignal.timeout(10_000) }),
      fetch(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&rettype=abstract&retmode=xml&id=${idList}`, { signal: AbortSignal.timeout(10_000) }),
    ]);

    if (!summaryRes.ok) {
      return NextResponse.json(
        { success: false, error: "Failed to fetch article details from PubMed." },
        { status: 502 }
      );
    }

    const summaryData: ESummaryResult = await summaryRes.json();

    // Parse abstracts from XML (efetch doesn't support JSON for abstracts)
    let abstracts: Record<string, string> = {};
    if (abstractRes.ok) {
      const xml = await abstractRes.text();
      abstracts = parseAbstractsFromXml(xml);
    }

    const articles = pmids.map((pmid) => {
      const article = summaryData.result[pmid];

      let doi: string | undefined;
      if (article.articleids) {
        const doiEntry = article.articleids.find((id) => id.idtype === "doi");
        if (doiEntry) doi = doiEntry.value;
      }
      if (!doi && article.elocationid?.startsWith("doi:")) {
        doi = article.elocationid.replace("doi: ", "").replace("doi:", "");
      }

      return {
        pmid,
        title: article.title,
        authors: article.authors?.map((a) => a.name) ?? [],
        journal: article.fulljournalname,
        pubDate: article.pubdate,
        abstract: abstracts[pmid] || "",
        ...(doi ? { doi } : {}),
      };
    });

    return NextResponse.json({ success: true, articles });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "An unexpected error occurred.";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
