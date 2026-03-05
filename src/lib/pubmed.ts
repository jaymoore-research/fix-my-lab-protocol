/**
 * Server-side PubMed search via NCBI E-utilities.
 * Returns article titles + abstracts for use as context in analysis prompts.
 *
 * Search strategy: multiple targeted queries run in parallel to maximise
 * coverage of method papers, troubleshooting guides, and optimisation studies.
 */

export interface PubMedArticle {
  pmid: string;
  title: string;
  authors: string[];
  journal: string;
  year: string;
  abstract: string;
}

function parseAbstractsFromXml(xml: string): Record<string, string> {
  const abstracts: Record<string, string> = {};
  const articleRegex = /<PubmedArticle>[\s\S]*?<\/PubmedArticle>/g;
  let match;
  while ((match = articleRegex.exec(xml)) !== null) {
    const block = match[0];
    const pmidMatch = block.match(/<PMID[^>]*>(\d+)<\/PMID>/);
    const abstractParts: string[] = [];
    const absRegex = /<AbstractText[^>]*?(?:\s+Label="([^"]*)")?[^>]*>([\s\S]*?)<\/AbstractText>/g;
    let absMatch;
    while ((absMatch = absRegex.exec(block)) !== null) {
      const label = absMatch[1];
      const text = absMatch[2].replace(/<[^>]+>/g, "").trim();
      // Include label for structured abstracts so we keep Methods/Results context
      if (label && label !== "UNLABELLED") {
        abstractParts.push(`${label}: ${text}`);
      } else {
        abstractParts.push(text);
      }
    }
    if (pmidMatch && abstractParts.length > 0) {
      abstracts[pmidMatch[1]] = abstractParts.join(" ");
    }
  }
  return abstracts;
}

function parseTitlesFromXml(xml: string): Record<string, { title: string; authors: string[]; journal: string; year: string }> {
  const results: Record<string, { title: string; authors: string[]; journal: string; year: string }> = {};
  const articleRegex = /<PubmedArticle>[\s\S]*?<\/PubmedArticle>/g;
  let match;
  while ((match = articleRegex.exec(xml)) !== null) {
    const block = match[0];
    const pmidMatch = block.match(/<PMID[^>]*>(\d+)<\/PMID>/);
    const titleMatch = block.match(/<ArticleTitle>([\s\S]*?)<\/ArticleTitle>/);
    const journalMatch = block.match(/<Title>([\s\S]*?)<\/Title>/);
    const yearMatch = block.match(/<PubDate>[\s\S]*?<Year>(\d{4})<\/Year>/);
    const authorBlocks = [...block.matchAll(/<LastName>([\s\S]*?)<\/LastName>/g)];

    if (pmidMatch) {
      results[pmidMatch[1]] = {
        title: titleMatch ? titleMatch[1].replace(/<[^>]+>/g, "").trim() : "",
        authors: authorBlocks.slice(0, 3).map((m) => m[1].trim()),
        journal: journalMatch ? journalMatch[1].replace(/<[^>]+>/g, "").trim() : "",
        year: yearMatch ? yearMatch[1] : "",
      };
    }
  }
  return results;
}

export async function searchPubMed(query: string, maxResults = 5): Promise<PubMedArticle[]> {
  try {
    const encoded = encodeURIComponent(query);
    const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&retmode=json&retmax=${maxResults}&sort=relevance&term=${encoded}`;
    const searchRes = await fetch(searchUrl, { signal: AbortSignal.timeout(8_000) });
    if (!searchRes.ok) return [];

    const searchData = await searchRes.json();
    const pmids: string[] = searchData.esearchresult?.idlist ?? [];
    if (pmids.length === 0) return [];

    const idList = pmids.join(",");
    const fetchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&rettype=abstract&retmode=xml&id=${idList}`;
    const fetchRes = await fetch(fetchUrl, { signal: AbortSignal.timeout(10_000) });
    if (!fetchRes.ok) return [];

    const xml = await fetchRes.text();
    const abstracts = parseAbstractsFromXml(xml);
    const metadata = parseTitlesFromXml(xml);

    return pmids
      .filter((id) => abstracts[id] && metadata[id])
      .map((id) => ({
        pmid: id,
        title: metadata[id].title,
        authors: metadata[id].authors,
        journal: metadata[id].journal,
        year: metadata[id].year,
        abstract: abstracts[id],
      }));
  } catch {
    return [];
  }
}

/**
 * Build a short citation key like "Chomczynski & Sacchi, 1987" from an article.
 */
export function shortCitation(a: PubMedArticle): string {
  if (a.authors.length === 0) return a.year || "Unknown";
  if (a.authors.length === 1) return `${a.authors[0]}, ${a.year}`;
  if (a.authors.length === 2) return `${a.authors[0]} & ${a.authors[1]}, ${a.year}`;
  return `${a.authors[0]} et al., ${a.year}`;
}

/**
 * Format articles as a compact context block for an LLM prompt.
 * Each article gets a human-readable citation key.
 * Preserves more abstract text (800 chars) to keep methods/results sections.
 */
export function formatArticlesAsContext(articles: PubMedArticle[]): string {
  if (articles.length === 0) return "";
  const sections = articles.map((a) => {
    const cite = shortCitation(a);
    const abs = a.abstract.length > 800 ? a.abstract.slice(0, 800) + "..." : a.abstract;
    return `(${cite}) ${a.title} [PMID:${a.pmid}]\n${abs}`;
  });
  return sections.join("\n\n");
}

/**
 * Build a map from citation keys (e.g. "Chomczynski & Sacchi, 1987") to PubMed URLs.
 */
export function buildCitationLinks(articles: PubMedArticle[]): Record<string, string> {
  const links: Record<string, string> = {};
  for (const a of articles) {
    const cite = shortCitation(a);
    links[cite] = `https://pubmed.ncbi.nlm.nih.gov/${a.pmid}/`;
  }
  return links;
}

/**
 * Generate targeted PubMed search queries for a given protocol.
 * Returns 5-7 queries covering different angles:
 * - Original method paper
 * - Protocol optimisation
 * - Troubleshooting / common errors
 * - Reagent-specific best practices
 * - Review articles
 */
export function buildSearchQueries(info: {
  technique: string;
  kit: string;
  manufacturer: string;
  keyReagents: string[];
  organism: string;
  criticalSteps?: string[];
}): string[] {
  const { technique, kit, manufacturer, keyReagents, organism, criticalSteps } = info;
  if (!technique) return [];

  const queries: string[] = [];

  // 1. Canonical method paper
  queries.push(`${technique} method protocol`);

  // 2. Kit-specific manufacturer protocol
  if (kit) {
    queries.push(`${kit} ${manufacturer || ""} protocol optimization`.trim());
  }

  // 3. Troubleshooting / common problems
  queries.push(`${technique} troubleshooting common problems`);

  // 4. Optimisation / best practices
  queries.push(`${technique} optimization best practices`);

  // 5. Review article (filtered by article type)
  queries.push(`${technique} review[pt] protocol`);

  // 6. Reagent-specific — search top 2 distinctive reagents
  for (const reagent of keyReagents.slice(0, 2)) {
    queries.push(`${reagent} ${technique} protocol`);
  }

  // 7. Organism-specific if provided
  if (organism) {
    queries.push(`${technique} ${organism} protocol`);
  }

  // 8. Critical step-specific — search the most failure-prone step
  if (criticalSteps && criticalSteps.length > 0) {
    queries.push(`${criticalSteps[0]} ${technique} troubleshooting`);
  }

  // 9. Comparison / benchmarking studies
  if (kit) {
    queries.push(`${technique} kit comparison performance`);
  }

  return queries;
}

/**
 * Run multiple PubMed search strategies in parallel, deduplicate,
 * and return the most relevant articles.
 */
export async function searchPubMedMultiStrategy(queries: string[], maxTotal = 10): Promise<PubMedArticle[]> {
  if (queries.length === 0) return [];

  // Run all searches in parallel (3 results each to stay fast)
  const results = await Promise.all(
    queries.map((q) => searchPubMed(q, 3))
  );

  // Deduplicate by PMID, keeping first occurrence (from more specific query)
  const seen = new Set<string>();
  const unique = results.flat().filter((a) => {
    if (seen.has(a.pmid)) return false;
    seen.add(a.pmid);
    return true;
  });

  // Prioritise: articles with longer abstracts (more detail) and review articles
  unique.sort((a, b) => {
    const aIsReview = a.title.toLowerCase().includes("review") ? 1 : 0;
    const bIsReview = b.title.toLowerCase().includes("review") ? 1 : 0;
    if (aIsReview !== bIsReview) return bIsReview - aIsReview;
    return b.abstract.length - a.abstract.length;
  });

  return unique.slice(0, maxTotal);
}
