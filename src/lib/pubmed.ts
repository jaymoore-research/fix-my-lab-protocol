/**
 * Server-side PubMed search via NCBI E-utilities.
 * Returns article titles + abstracts for use as context in analysis prompts.
 */

interface PubMedArticle {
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
    // Grab all AbstractText blocks (structured abstracts have multiple)
    const abstractParts: string[] = [];
    const absRegex = /<AbstractText[^>]*>([\s\S]*?)<\/AbstractText>/g;
    let absMatch;
    while ((absMatch = absRegex.exec(block)) !== null) {
      abstractParts.push(absMatch[1].replace(/<[^>]+>/g, "").trim());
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
    const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&retmode=json&retmax=${maxResults}&term=${encoded}`;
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
 * Format articles as a compact context block for an LLM prompt.
 */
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
 */
export function formatArticlesAsContext(articles: PubMedArticle[]): string {
  if (articles.length === 0) return "";
  const sections = articles.map((a) => {
    const cite = shortCitation(a);
    const abs = a.abstract.length > 500 ? a.abstract.slice(0, 500) + "..." : a.abstract;
    return `(${cite}) ${a.title} [PMID:${a.pmid}]\n${abs}`;
  });
  return sections.join("\n\n");
}
