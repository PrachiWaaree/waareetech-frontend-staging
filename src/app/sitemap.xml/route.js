import { fetchUrlGenerator } from "../../utilities/common";
import { API_ENDPOINTS } from "../../config/endpoints";

export const dynamic = "force-dynamic";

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

    const xml = await response.text();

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
