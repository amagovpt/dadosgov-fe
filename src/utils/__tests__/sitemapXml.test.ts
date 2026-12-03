import { describe, expect, it } from "vitest";
import { flattenSitemapHrefs, footerToSitemapNodes } from "../buildSitemap";
import {
  escapeXml,
  localizedLoc,
  renderSitemapIndex,
  renderUrlset,
  toIndexablePath,
} from "../sitemapXml";
import { getSiteUrl } from "../siteUrl";

describe("flattenSitemapHrefs", () => {
  it("keeps internal hrefs once, drops sections, externals, query and trailing slash", () => {
    const hrefs = flattenSitemapHrefs([
      { id: "a", label: "A", href: "/datasets/" },
      {
        id: "s",
        label: "Section",
        children: [
          { id: "b", label: "B", href: "/datasets?sort=-created" },
          { id: "c", label: "C", href: "/reuses#top" },
          { id: "d", label: "D", href: "https://example.org", external: true },
          { id: "e", label: "E", href: "mailto:x@y.pt" },
        ],
      },
    ]);
    expect(hrefs).toEqual(["/datasets", "/reuses"]);
  });
});

describe("footerToSitemapNodes", () => {
  it("keeps only enabled groups and enabled links, plus related links", () => {
    const hrefs = flattenSitemapHrefs(
      footerToSitemapNodes({
        groups: [
          {
            label: "Ativo",
            enabled: true,
            cards: [
              { title: "On", href: "/datasets", enabled: true },
              { title: "Off", href: "/roadmap", enabled: false },
            ],
          },
          {
            label: "Desativado",
            enabled: false,
            cards: [{ title: "Hidden", href: "/glossario", enabled: true }],
          },
        ],
        related: [{ children: "Termos", href: "/termos-de-utilizacao" }],
      })
    );
    expect(hrefs).toEqual(["/datasets", "/termos-de-utilizacao"]);
  });

  it("tolerates an empty footer", () => {
    expect(footerToSitemapNodes(undefined)).toEqual([]);
  });
});

describe("toIndexablePath", () => {
  const locales = ["pt", "en"];
  it("strips the locale, query and trailing slash", () => {
    expect(toIndexablePath("/pt/datasets/x/?a=1", locales)).toBe("/datasets/x");
    expect(toIndexablePath("/en", locales)).toBe("/");
    expect(toIndexablePath("/glossario", locales)).toBe("/glossario");
  });

  it("drops external, backend and non-indexable routes", () => {
    for (const href of ["https://x.pt", "//x.pt", "#a", "/api/1/", "/pt/login?next=/", "/admin"]) {
      expect(toIndexablePath(href, locales)).toBeNull();
    }
  });
});

describe("localizedLoc", () => {
  it("prefixes the locale and always ends with a slash", () => {
    expect(localizedLoc("https://dados.gov.pt", "pt", "/")).toBe("https://dados.gov.pt/pt/");
    expect(localizedLoc("https://dados.gov.pt", "en", "/datasets")).toBe(
      "https://dados.gov.pt/en/datasets/"
    );
    expect(localizedLoc("https://dados.gov.pt", "pt", "/glossario/")).toBe(
      "https://dados.gov.pt/pt/glossario/"
    );
  });
});

describe("renderUrlset", () => {
  it("renders loc, lastmod, changefreq and priority like the pt-frontend", () => {
    const xml = renderUrlset([
      {
        loc: "https://dados.gov.pt/pt/a&b/",
        lastmod: "2026-11-27T00:00:00.000Z",
        changefreq: "weekly",
        priority: 0.8,
      },
    ]);
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    expect(xml).toContain("<loc>https://dados.gov.pt/pt/a&amp;b/</loc>");
    expect(xml).toContain("<lastmod>2026-11-27T00:00:00.000Z</lastmod>");
    expect(xml).toContain("<changefreq>weekly</changefreq>");
    expect(xml).toContain("<priority>0.8</priority>");
    expect(escapeXml(`<"'>`)).toBe("&lt;&quot;&apos;&gt;");
  });
});

describe("renderSitemapIndex", () => {
  it("lists each locale sitemap", () => {
    const xml = renderSitemapIndex([
      "https://dados.gov.pt/sitemap/en.xml",
      "https://dados.gov.pt/sitemap/pt.xml",
    ]);
    expect(xml).toContain("<sitemapindex");
    expect(xml).toContain("<loc>https://dados.gov.pt/sitemap/en.xml</loc>");
    expect(xml).toContain("<loc>https://dados.gov.pt/sitemap/pt.xml</loc>");
  });
});

describe("getSiteUrl", () => {
  it("is always https and prefers the forwarded host", () => {
    const headers = new Headers({ host: "internal:3000", "x-forwarded-host": "dados.gov.pt" });
    expect(getSiteUrl(headers)).toBe("https://dados.gov.pt");
    expect(getSiteUrl(new Headers({ host: "localhost:3000" }))).toBe("https://localhost:3000");
  });
});
