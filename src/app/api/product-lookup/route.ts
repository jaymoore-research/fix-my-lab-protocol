import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-guard";

interface ProductRequest {
  products: {
    name: string;
    supplier: string;
    catalogNumber: string;
  }[];
}

interface ProductInfo {
  catalogNumber: string;
  productUrl: string;
  description: string;
  imageUrl: string | null;
  specSheetUrl: string | null;
}

// Build product page URLs from known supplier patterns
function getSupplierUrls(supplier: string, catalogNumber: string): {
  productUrl: string;
  specSheetUrl: string | null;
} {
  const cat = catalogNumber.trim();
  const s = supplier.toLowerCase();

  if (s.includes("thermo") || s.includes("fisher") || s.includes("invitrogen") || s.includes("gibco")) {
    return {
      productUrl: `https://www.thermofisher.com/order/catalog/product/${cat}`,
      specSheetUrl: null,
    };
  }

  if (s.includes("sigma") || s.includes("millipore") || s.includes("merck")) {
    return {
      productUrl: `https://www.sigmaaldrich.com/product/${cat}`,
      specSheetUrl: null,
    };
  }

  if (s.includes("promega")) {
    return {
      productUrl: `https://www.promega.com/products/all-products/?catNum=${cat}`,
      specSheetUrl: null,
    };
  }

  if (s.includes("corning")) {
    return {
      productUrl: `https://ecatalog.corning.com/life-sciences/b2b/US/en/General-Labware/search?term=${cat}`,
      specSheetUrl: null,
    };
  }

  if (s.includes("bio-rad") || s.includes("biorad")) {
    return {
      productUrl: `https://www.bio-rad.com/en-us/search?query=${cat}`,
      specSheetUrl: null,
    };
  }

  if (s.includes("qiagen")) {
    return {
      productUrl: `https://www.qiagen.com/search?query=${cat}`,
      specSheetUrl: null,
    };
  }

  if (s.includes("neb") || s.includes("new england bio")) {
    return {
      productUrl: `https://www.neb.com/en-us/search#${cat}`,
      specSheetUrl: null,
    };
  }

  if (s.includes("abcam")) {
    return {
      productUrl: `https://www.abcam.com/search?search=${cat}`,
      specSheetUrl: null,
    };
  }

  // Fallback: Google search
  return {
    productUrl: `https://www.google.com/search?q=${encodeURIComponent(supplier + " " + cat)}`,
    specSheetUrl: null,
  };
}

async function fetchProductMeta(url: string): Promise<{ description: string; imageUrl: string | null }> {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
        "Accept": "text/html",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) return { description: "", imageUrl: null };

    const html = await res.text();

    // Extract og:description or meta description
    let description = "";
    const ogDesc = html.match(/<meta[^>]+property="og:description"[^>]+content="([^"]+)"/i)
      || html.match(/<meta[^>]+content="([^"]+)"[^>]+property="og:description"/i);
    if (ogDesc) {
      description = ogDesc[1];
    } else {
      const metaDesc = html.match(/<meta[^>]+name="description"[^>]+content="([^"]+)"/i)
        || html.match(/<meta[^>]+content="([^"]+)"[^>]+name="description"/i);
      if (metaDesc) description = metaDesc[1];
    }

    // Extract og:image
    let imageUrl: string | null = null;
    const ogImage = html.match(/<meta[^>]+property="og:image"[^>]+content="([^"]+)"/i)
      || html.match(/<meta[^>]+content="([^"]+)"[^>]+property="og:image"/i);
    if (ogImage) {
      imageUrl = ogImage[1];
      // Make absolute if relative
      if (imageUrl.startsWith("/")) {
        const urlObj = new URL(url);
        imageUrl = `${urlObj.origin}${imageUrl}`;
      }
    }

    // Decode HTML entities
    description = description
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .slice(0, 500);

    return { description, imageUrl };
  } catch {
    return { description: "", imageUrl: null };
  }
}

export async function POST(request: NextRequest) {
  const denied = await requireAuth();
  if (denied) return denied;

  try {
    const body: ProductRequest = await request.json();
    const { products } = body;

    if (!products || !Array.isArray(products) || products.length === 0) {
      return NextResponse.json({ success: true, products: [] });
    }

    // Limit to 15 products to avoid excessive fetching
    const toFetch = products.slice(0, 15);

    const results: ProductInfo[] = await Promise.all(
      toFetch.map(async (p) => {
        const { productUrl, specSheetUrl } = getSupplierUrls(p.supplier, p.catalogNumber);
        const meta = await fetchProductMeta(productUrl);

        return {
          catalogNumber: p.catalogNumber,
          productUrl,
          description: meta.description,
          imageUrl: meta.imageUrl,
          specSheetUrl,
        };
      })
    );

    return NextResponse.json({ success: true, products: results });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
