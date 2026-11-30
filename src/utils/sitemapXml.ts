export interface SitemapUrl {
  loc: string;
  lastmod: string;
  changefreq: string;
  priority: number;
}

export const SITEMAP_HEADERS = {
  "Content-Type": "application/xml",
  "Cache-Control": "public, max-age=3600, s-maxage=3600",
};

/**
 * Locale-less page prefixes kept out of search engines. `robots.ts` disallows them
 * and the sitemap drops them even when the CMS menu links to them (e.g. login).
 */
export const NON_INDEXABLE_PAGE_PREFIXES = [
  "/admin",
  "/login",
  "/register",
  "/loginregister",
  "/reset-password",
  "/complete-registration",
  "/migrate-account",
  "/pesquisa",
  "/reuses/preview",
  "/dataservices/preview",
];

/**
 * Normalizes a CMS href to a locale-less page path, or `null` when it is not an
 * indexable page of this site (external, anchor, backend route, login, …).
 */
export function toIndexablePath(href: string, locales: readonly string[]): string | null {
  if (!href || !href.startsWith("/") || href.startsWith("//")) return null;
  let path = href.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  const first = path.split("/")[1] ?? "";
  if (locales.includes(first)) path = path.slice(first.length + 1) || "/";
  const blocked = ["/api", "/auth", "/internal-api", "/saml", "/s", ...NON_INDEXABLE_PAGE_PREFIXES];
  if (blocked.some((p) => path === p || path.startsWith(`${p}/`))) return null;
  return path;
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** `https://host/<locale><path>/` — the site runs with `trailingSlash: true`. */
export function localizedLoc(siteUrl: string, locale: string, path: string): string {
  const clean = path.replace(/\/+$/, "");
  return `${siteUrl}/${locale}${clean}/`;
}

export function renderUrlset(urls: SitemapUrl[]): string {
  const body = urls
    .map(
      (url) => `
  <url>
    <loc>${escapeXml(url.loc)}</loc>
    <lastmod>${url.lastmod}</lastmod>
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>
  </url>`
    )
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}
</urlset>`;
}

export function renderSitemapIndex(locs: string[]): string {
  const body = locs
    .map(
      (loc) => `
  <sitemap>
    <loc>${escapeXml(loc)}</loc>
  </sitemap>`
    )
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}
</sitemapindex>`;
}
