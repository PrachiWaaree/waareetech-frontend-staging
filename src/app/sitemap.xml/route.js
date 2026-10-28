import { fetchUrlGenerator } from "../../utilities/common";
import { API_ENDPOINTS } from "../../config/endpoints";
import { CANONICAL_BASE_URL } from "../../config/canonical";

export const dynamic = "force-dynamic";

// Rewrite a CMS <loc> to match the page's canonical URL: canonical host
// (non-www), trailing slash on page paths (not on files like .pdf).
const toCanonicalLoc = (loc = "") => {
  const raw = loc.trim();
  const path = raw.replace(/^https?:\/\/[^/]+/i, "") || "/";
  // Real file types only: page slugs can contain dates like "13.11.2025".
  const isFile = /\.(pdf|jpe?g|png|webp|gif|svg|docx?|xlsx?|pptx?|zip|xml|txt)$/i.test(path);
  const normalizedPath = isFile || path.endsWith("/") ? path : `${path}/`;
  return `${CANONICAL_BASE_URL}${normalizedPath}`;
};

// Normalise every <loc> to the canonical form and drop duplicate entries
// (same idea as the waaree.com sitemap route).
const normalizeSitemapXml = (xml = "") => {
  const seen = new Set();
  return xml.replace(/<url>[\s\S]*?<\/url>\s*/g, (block) => {
    const match = block.match(/<loc>([\s\S]*?)<\/loc>/);
    if (!match) return block;
    const loc = toCanonicalLoc(match[1]);
    const key = loc.toLowerCase();
    if (seen.has(key)) return "";
    seen.add(key);
    return block.replace(match[0], `<loc>${loc}</loc>`);
  });
};

export async function GET() {
  try {
    const url = await fetchUrlGenerator(true, API_ENDPOINTS.SITEMAP);
    const response = await fetch(url, {
      cache: 'no-store',
    });

    if (!response.ok) {
        const errorText = await response.text().catch(() => "No error body");
        console.error(`[Sitemap] Fetch failed: ${url} -> Status: ${response.status}`, errorText);
        return new Response(`Error fetching sitemap from CMS (Status: ${response.status})`, { status: 500 });
    }

    const xml = normalizeSitemapXml(await response.text());

    return new Response(xml, {
      headers: {
        "Content-Type": "application/xml",
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    });
  } catch (error) {
    console.error("Sitemap generation error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
