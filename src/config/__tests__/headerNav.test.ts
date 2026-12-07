import { describe, expect, it } from "vitest";
import {
  BRAND_LOGO_FALLBACK,
  ECOSYSTEM_FALLBACK,
  resolveBrandLogo,
  resolveEcosystemEntries,
} from "../headerNav";
import type { HeaderNavItem } from "@/service/types/header";
import type { Image } from "@/service/types/shared";

const asset = (slug: string): Image => ({ url: "", fileName: slug, id: "id-" + slug, slug });

const entry = (overrides: Partial<HeaderNavItem>): HeaderNavItem => ({
  id: null,
  label: "Gov.pt",
  href: "https://www.gov.pt/",
  icon: null,
  logo: null,
  logoImg: null,
  bgColor: null,
  external: true,
  enabled: null,
  isLogout: null,
  ...overrides,
});

describe("resolveBrandLogo", () => {
  it("uses the Squidex asset through the /assets proxy", () => {
    expect(resolveBrandLogo([asset("dados.gov-logocores.png")])).toBe(
      "/assets/dados.gov-logocores.png"
    );
  });

  it("falls back to the file in public/ when the CMS has no logo", () => {
    expect(resolveBrandLogo(undefined)).toBe(BRAND_LOGO_FALLBACK);
    expect(resolveBrandLogo(null)).toBe(BRAND_LOGO_FALLBACK);
    expect(resolveBrandLogo([])).toBe(BRAND_LOGO_FALLBACK);
  });
});

describe("resolveEcosystemEntries", () => {
  it("uses the whole code list when the CMS returns no entries", () => {
    expect(resolveEcosystemEntries(undefined)).toBe(ECOSYSTEM_FALLBACK);
    expect(resolveEcosystemEntries([])).toBe(ECOSYSTEM_FALLBACK);
  });

  it("prefers the Squidex asset over the legacy path", () => {
    const [resolved] = resolveEcosystemEntries([
      entry({ logoImg: [asset("logo-gov.svg")], logo: "/Ecossistema/other.svg" }),
    ]);
    expect(resolved.logo).toBe("/assets/logo-gov.svg");
  });

  it("keeps the legacy path when there is no asset", () => {
    const [resolved] = resolveEcosystemEntries([entry({ logo: "/Ecossistema/custom.svg" })]);
    expect(resolved.logo).toBe("/Ecossistema/custom.svg");
  });

  it("falls back to the code logo and colour matched by host, with or without www", () => {
    const [withWww, withoutWww] = resolveEcosystemEntries([
      entry({ href: "https://www.gov.pt/" }),
      entry({ href: "https://gov.pt" }),
    ]);
    expect(withWww.logo).toBe("/Ecossistema/logo_gov.svg");
    expect(withWww.bgColor).toBe("#034AD8");
    expect(withoutWww.logo).toBe("/Ecossistema/logo_gov.svg");
  });

  it("keeps the CMS colour when it is set", () => {
    const [resolved] = resolveEcosystemEntries([entry({ bgColor: "#123456" })]);
    expect(resolved.bgColor).toBe("#123456");
  });

  it("leaves an unknown entry without a logo instead of an empty src", () => {
    const [resolved] = resolveEcosystemEntries([
      entry({ label: "Novo", href: "https://novo.gov.pt/" }),
    ]);
    expect(resolved.logo).toBeNull();
    expect(resolved.bgColor).toBeNull();
    expect(resolved.label).toBe("Novo");
  });
});
