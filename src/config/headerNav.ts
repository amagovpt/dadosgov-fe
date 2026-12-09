import type { HeaderNavItem } from "@/service/types/header";
import type { Image } from "@/service/types/shared";
import { getAssets } from "@/utils/getAssets";

export interface AreaOption {
  value: string;
  label: string;
  href: string;
  hidden?: boolean;
}

export interface LanguageOption {
  value: string;
  labelKey: string;
  abbr: string;
}

export const isEnabled = <T extends { enabled?: boolean | null; requiresAuth?: boolean | null }>(
  item: T,
  isAuthenticated: boolean
): boolean => item.enabled !== false && (!item.requiresAuth || isAuthenticated);

export const languages: LanguageOption[] = [
  {
    value: "pt",
    labelKey: "header.languages.portuguese",
    abbr: "PT",
  },
  {
    value: "en",
    labelKey: "header.languages.english",
    abbr: "EN",
  },
];

export const areas: AreaOption[] = [
  { value: "1", label: "Portal", href: "/" },
  { value: "2", label: "Iniciar Sessão", href: "/login", hidden: true },
];

// ---------------------------------------------------------------------------
// Brand and ecosystem logos: Squidex first, the files in `public/` as fallback.
// ---------------------------------------------------------------------------

export const BRAND_LOGO_FALLBACK = "/Logos/Dados.gov_logocores.png";

const ecosystemEntry = (
  label: string,
  href: string,
  logo: string,
  bgColor: string
): HeaderNavItem => ({
  id: null,
  label,
  href,
  icon: null,
  logo,
  bgColor,
  external: true,
  enabled: true,
  isLogout: null,
});

/** Mirrors the Squidex seed; shown when the CMS returns no ecosystem entries. */
export const ECOSYSTEM_FALLBACK: HeaderNavItem[] = [
  ecosystemEntry("Gov.pt", "https://www.gov.pt/", "/Ecossistema/logo_gov.svg", "#034AD8"),
  ecosystemEntry(
    "Academia Portugal Digital",
    "https://academiaportugaldigital.pt/",
    "/Ecossistema/academia_gov.svg",
    "#d6e045"
  ),
  ecosystemEntry(
    "Digital.gov",
    "https://digital.gov.pt/",
    "/Ecossistema/digital_gov.svg",
    "#2c5ce7"
  ),
  ecosystemEntry("Mosaico", "https://mosaico.gov.pt/", "/Ecossistema/mosaico_gov.svg", "#0902a2"),
  ecosystemEntry(
    "Inteligência Artificial",
    "https://ia.gov.pt/",
    "/Ecossistema/ia_gov.svg",
    "#A855F7"
  ),
  ecosystemEntry("Dados Abertos", "https://dados.gov.pt", "/Ecossistema/dados_gov.svg", "#ff7000"),
  ecosystemEntry(
    "Interoperabilidade",
    "https://www.iap.gov.pt/",
    "/Ecossistema/iap_gov.svg",
    "#0e02f2"
  ),
  ecosystemEntry(
    "Acessibilidade",
    "https://www.acessibilidade.gov.pt/",
    "/Ecossistema/acessibilidade_gov.svg",
    "#333399"
  ),
  ecosystemEntry(
    "Autenticação.gov",
    "https://www.autenticacao.gov.pt/",
    "/Ecossistema/autent_gov.svg",
    "#3C5BDC"
  ),
  ecosystemEntry(
    "Territórios Inteligentes",
    "https://territoriosinteligentes.gov.pt/",
    "/Ecossistema/territorios_gov.svg",
    "#198656"
  ),
  ecosystemEntry(
    "Participação Cívica",
    "https://participa.gov.pt/",
    "/Ecossistema/participa_gov.svg",
    "#092c4c"
  ),
  ecosystemEntry(
    "E-Avalia",
    "https://eavalia.arte.gov.pt/",
    "/Ecossistema/eavalia_gov.svg",
    "#2B658D"
  ),
  ecosystemEntry("Portal ARTE", "https://www.arte.gov.pt/", "/Ecossistema/arte_gov.svg", "#0E02F2"),
];

const assetSrc = (assets?: Image[] | null): string | null => {
  const slug = assets?.[0]?.slug;
  return slug ? getAssets(slug) : null;
};

/** Hostname without `www.`, so `https://www.gov.pt/` and `gov.pt` match. */
const hostKey = (href: string): string | null => {
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
};

const fallbackByHost = new Map(ECOSYSTEM_FALLBACK.map((entry) => [hostKey(entry.href), entry]));

export const resolveBrandLogo = (logo?: Image[] | null): string =>
  assetSrc(logo) ?? BRAND_LOGO_FALLBACK;

/**
 * Ecosystem entries with their logo resolved to a single `logo` src:
 * the Squidex asset (`logoImg`), else the legacy `logo` path, else the code file matched by
 * the entry's host (the CMS `id`s are null). `bgColor` falls back the same way. With no
 * entries at all (CMS down or empty) the whole code list is used.
 */
export const resolveEcosystemEntries = (entries?: HeaderNavItem[] | null): HeaderNavItem[] => {
  if (!entries?.length) return ECOSYSTEM_FALLBACK;

  return entries.map((entry) => {
    const fallback = fallbackByHost.get(hostKey(entry.href));
    return {
      ...entry,
      logo: assetSrc(entry.logoImg) ?? (entry.logo || fallback?.logo || null),
      bgColor: entry.bgColor || fallback?.bgColor || null,
    };
  });
};
