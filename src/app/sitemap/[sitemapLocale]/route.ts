import { i18nConfig } from "@/config/i18nConfig";
import { getFooter } from "@/service/commom/footer";
import { getHeaderNavigation } from "@/service/commom/header";
import { buildSitemap, flattenSitemapHrefs, footerToSitemapNodes } from "@/utils/buildSitemap";
import { getSiteUrl } from "@/utils/siteUrl";
import {
  localizedLoc,
  renderUrlset,
  SITEMAP_HEADERS,
  toIndexablePath,
  type SitemapUrl,
} from "@/utils/sitemapXml";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ sitemapLocale: string }> }
) {
  const { sitemapLocale } = await params;
  const sanitizedSitemapLocale = sitemapLocale.replace(".xml", "");
  if (!i18nConfig.locales.includes(sanitizedSitemapLocale)) {
    return new Response("Not found", { status: 404 });
  }

  const siteUrl = getSiteUrl(request.headers);
  const lastmod = new Date().toISOString();
  const seen = new Set<string>();
  const links: SitemapUrl[] = [];

  const add = (href: string, priority: number) => {
    const path = toIndexablePath(href, i18nConfig.locales);
    if (!path || seen.has(path)) return;
    seen.add(path);
    links.push({
      loc: localizedLoc(siteUrl, sanitizedSitemapLocale, path),
      lastmod,
      changefreq: "weekly",
      priority,
    });
  };

  add("/", 0.8);

  // Every other URL comes from the CMS, keeping only what is active there:
  // header → `buildSitemap` drops `enabled === false` (item or parent) and `requiresAuth`;
  // footer → `footerToSitemapNodes` keeps groups/links with `enabled === true`, as `Footer.tsx`.
  const [header, footer] = await Promise.allSettled([
    getHeaderNavigation(sanitizedSitemapLocale),
    getFooter(sanitizedSitemapLocale),
  ]);

  if (header.status === "fulfilled") {
    flattenSitemapHrefs(buildSitemap(header.value)).forEach((href) => add(href, 0.6));
  } else {
    console.error("Sitemap: failed to load header navigation", header.reason);
  }

  if (footer.status === "fulfilled") {
    flattenSitemapHrefs(footerToSitemapNodes(footer.value)).forEach((href) => add(href, 0.6));
  } else {
    console.error("Sitemap: failed to load footer", footer.reason);
  }

  return new Response(renderUrlset(links), { headers: SITEMAP_HEADERS });
}
