import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { getSiteUrl } from "@/utils/siteUrl";
import { NON_INDEXABLE_PAGE_PREFIXES } from "@/utils/sitemapXml";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const LOCALES = ["en", "pt"];

  const AllowedPaths = ["*"];

  // Private, transactional or duplicate-content routes. `/*/` covers both locales.
  const DisallowedPaths = [
    "/api/",
    "/auth/",
    "/internal-api/",
    "/saml/",
    "/s/",
    ...NON_INDEXABLE_PAGE_PREFIXES.map((prefix) => `/*${prefix}/`),
  ];

  const siteUrl = getSiteUrl(await headers());

  return {
    rules: {
      userAgent: "*",
      allow: AllowedPaths,
      disallow: DisallowedPaths,
    },
    sitemap: [
      `${siteUrl}/sitemap/sitemap.xml`,
      ...LOCALES.map((locale) => `${siteUrl}/sitemap/${locale}.xml`),
    ],
  };
}
