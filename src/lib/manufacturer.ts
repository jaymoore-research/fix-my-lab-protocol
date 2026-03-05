/**
 * Server-side manufacturer protocol fetching.
 * Searches for official manufacturer protocols/handbooks and extracts
 * relevant instructions to use as context for analysis.
 */

const MANUFACTURER_DOMAINS: Record<string, string> = {
  thermo: "thermofisher.com",
  thermofisher: "thermofisher.com",
  invitrogen: "thermofisher.com",
  gibco: "thermofisher.com",
  ambion: "thermofisher.com",
  qiagen: "qiagen.com",
  promega: "promega.com",
  "new england biolabs": "neb.com",
  "new england": "neb.com",
  neb: "neb.com",
  "bio-rad": "bio-rad.com",
  biorad: "bio-rad.com",
  sigma: "sigmaaldrich.com",
  "sigma-aldrich": "sigmaaldrich.com",
  millipore: "sigmaaldrich.com",
  roche: "lifescience.roche.com",
  takara: "takarabio.com",
  clontech: "takarabio.com",
  agilent: "agilent.com",
  illumina: "illumina.com",
  zymo: "zymoresearch.com",
  abcam: "abcam.com",
  "cell signaling": "cellsignal.com",
  cst: "cellsignal.com",
  beckman: "beckman.com",
  corning: "corning.com",
  sartorius: "sartorius.com",
  eppendorf: "eppendorf.com",
  macherey: "mn-net.com",
  "macherey-nagel": "mn-net.com",
};

function guessManufacturerDomain(manufacturer: string): string | null {
  const lower = manufacturer.toLowerCase().trim();
  for (const [key, domain] of Object.entries(MANUFACTURER_DOMAINS)) {
    if (lower.includes(key)) return domain;
  }
  return null;
}

export interface ManufacturerProtocol {
  source: string;
  url: string;
  content: string;
}

/**
 * Search for and fetch manufacturer protocol pages.
 * Returns formatted context string for the analysis prompt.
 */
export async function fetchManufacturerProtocol(info: {
  technique: string;
  kit: string;
  manufacturer: string;
  keyReagents: string[];
}): Promise<{ context: string; protocols: ManufacturerProtocol[] }> {
  const empty = { context: "", protocols: [] };
  const { technique, kit, manufacturer, keyReagents } = info;

  // Build search queries
  const queries: string[] = [];
  const domain = manufacturer ? guessManufacturerDomain(manufacturer) : null;
  const siteFilter = domain ? ` site:${domain}` : "";

  if (kit) {
    // Protocol / handbook
    queries.push(`"${kit}" protocol handbook${siteFilter}`);
    // Troubleshooting guide / FAQ
    queries.push(`"${kit}" troubleshooting FAQ${siteFilter}`);
  }

  if (manufacturer && keyReagents.length > 0) {
    const reagent = keyReagents[0];
    queries.push(`"${reagent}" protocol instructions${siteFilter}`);
  }

  // Fallback: technique + manufacturer
  if (queries.length === 0 && manufacturer) {
    queries.push(`${technique} protocol ${manufacturer}`);
  }

  // Try reagent-specific manufacturer pages even without a named kit
  if (queries.length === 0 && keyReagents.length > 0) {
    queries.push(`"${keyReagents[0]}" protocol manufacturer instructions`);
  }

  if (queries.length === 0) return empty;

  // Search and fetch in parallel (max 2 queries)
  const protocols: ManufacturerProtocol[] = [];

  const fetchResults = await Promise.all(
    queries.slice(0, 3).map(async (query) => {
      try {
        // Use Google search to find the protocol page
        const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}&num=3`;
        const searchRes = await fetch(searchUrl, {
          headers: {
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            Accept: "text/html",
          },
          signal: AbortSignal.timeout(8_000),
        });
        if (!searchRes.ok) return null;

        const html = await searchRes.text();

        // Extract URLs from search results
        const urlMatches = [...html.matchAll(/href="(https?:\/\/[^"&]+)"/g)]
          .map((m) => m[1])
          .filter((u) => {
            // Filter to manufacturer/protocol-related pages
            const lower = u.toLowerCase();
            return (
              !lower.includes("google.com") &&
              !lower.includes("youtube.com") &&
              !lower.includes("wikipedia.org") &&
              (domain ? lower.includes(domain) : true) &&
              (lower.includes("protocol") ||
                lower.includes("handbook") ||
                lower.includes("manual") ||
                lower.includes("instruction") ||
                lower.includes("product") ||
                lower.includes("tech") ||
                // Accept any manufacturer domain page
                (domain && lower.includes(domain)))
            );
          })
          .slice(0, 2);

        if (urlMatches.length === 0) return null;

        // Fetch the first matching page
        const pageUrl = urlMatches[0];
        const pageRes = await fetch(pageUrl, {
          headers: {
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            Accept: "text/html",
          },
          signal: AbortSignal.timeout(10_000),
          redirect: "follow",
        });
        if (!pageRes.ok) return null;

        const pageHtml = await pageRes.text();

        // Extract text content (strip HTML tags, collapse whitespace)
        const textContent = pageHtml
          .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
          .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
          .replace(/<nav[^>]*>[\s\S]*?<\/nav>/gi, "")
          .replace(/<footer[^>]*>[\s\S]*?<\/footer>/gi, "")
          .replace(/<header[^>]*>[\s\S]*?<\/header>/gi, "")
          .replace(/<[^>]+>/g, " ")
          .replace(/&nbsp;/g, " ")
          .replace(/&amp;/g, "&")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/&#\d+;/g, "")
          .replace(/\s+/g, " ")
          .trim();

        // Extract a meaningful portion (look for protocol-related sections)
        const protocolSection = extractProtocolSection(textContent, 3000);
        if (protocolSection.length < 100) return null;

        return {
          source: new URL(pageUrl).hostname.replace("www.", ""),
          url: pageUrl,
          content: protocolSection,
        } as ManufacturerProtocol;
      } catch {
        return null;
      }
    })
  );

  for (const result of fetchResults) {
    if (result) protocols.push(result);
  }

  if (protocols.length === 0) return empty;

  // Format as context
  const context = protocols
    .map(
      (p) =>
        `[Source: ${p.source}]\n${p.content}`
    )
    .join("\n\n---\n\n");

  return { context, protocols };
}

/**
 * Extract the most protocol-relevant section from page text.
 * Looks for keywords like "protocol", "procedure", "steps", etc.
 */
function extractProtocolSection(text: string, maxChars: number): string {
  const lower = text.toLowerCase();

  // Try to find a protocol/procedure section
  const markers = [
    "protocol",
    "procedure",
    "step 1",
    "step-by-step",
    "instructions",
    "method",
    "workflow",
    "preparation",
    "before you begin",
    "important notes",
  ];

  let bestStart = -1;
  for (const marker of markers) {
    const idx = lower.indexOf(marker);
    if (idx !== -1 && (bestStart === -1 || idx < bestStart)) {
      bestStart = idx;
    }
  }

  // If no marker found, take from the beginning (skip first 200 chars of nav/header junk)
  if (bestStart === -1) {
    bestStart = Math.min(200, text.length);
  }

  // Go back a bit to capture the section heading
  bestStart = Math.max(0, bestStart - 50);

  const section = text.slice(bestStart, bestStart + maxChars).trim();
  return section + (text.length > bestStart + maxChars ? "..." : "");
}

/**
 * Format manufacturer protocols as a compact context block for an LLM prompt.
 */
export function formatManufacturerAsContext(protocols: ManufacturerProtocol[]): string {
  if (protocols.length === 0) return "";
  return protocols
    .map((p) => `[${p.source}] ${p.content}`)
    .join("\n\n");
}
