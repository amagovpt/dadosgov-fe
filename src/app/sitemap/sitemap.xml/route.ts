import { getSiteUrl } from "@/utils/siteUrl";
import { renderSitemapIndex, SITEMAP_HEADERS } from "@/utils/sitemapXml";

export async function GET(request: Request) {
  const LOCALES = ["en", "pt"];
  const siteUrl = getSiteUrl(request.headers);

  const sitemapIndexXML = renderSitemapIndex(
    LOCALES.map((locale) => `${siteUrl}/sitemap/${locale}.xml`)
  );

  return new Response(sitemapIndexXML, { headers: SITEMAP_HEADERS });
}
