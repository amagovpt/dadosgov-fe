import { isEnabled } from "@/config/headerNav";
import type {
  HeaderNavigationData,
  HeaderNavCard,
  HeaderNavGroup,
} from "@/service/types/header";
import type { Footer } from "@/service/types/header/footer";

export interface SitemapNode {
  id: string;
  label: string;
  /** ausente em nós puramente de secção / que só abrem submenu (href === "#") */
  href?: string;
  external?: boolean;
  children?: SitemapNode[];
}

function cardToNode(
  card: HeaderNavCard,
  submenus: HeaderNavGroup[],
  isAuthenticated: boolean
): SitemapNode {
  const submenu = card.opensSubmenu
    ? submenus.find((s) => s.id === card.opensSubmenu)
    : undefined;

  const children =
    submenu && isEnabled(submenu, isAuthenticated)
      ? (submenu.cards ?? [])
          .filter((c) => isEnabled(c, isAuthenticated))
          .map((c) => cardToNode(c, submenus, isAuthenticated))
      : undefined;

  return {
    id: card.id,
    label: card.title,
    href: card.href && card.href !== "#" ? card.href : undefined,
    ...(children?.length ? { children } : {}),
  };
}

export const FOOTER_PAGE_PATHS = [
  "/areas-tematicas",
  "/noticias",
  "/roadmap",
  "/ajuda-e-contactos",
  "/termos-de-utilizacao",
  "/sitemap",
] as const;


export function footerToSitemapNodes(
  footer: Pick<Footer, "groups" | "related"> | undefined
): SitemapNode[] {
  const groups = (footer?.groups ?? [])
    .filter((group) => group.enabled === true)
    .map((group, i) => ({
      id: `footer-group-${i}`,
      label: group.label,
      children: (group.cards ?? [])
        .filter((card) => card.enabled === true)
        .map((card, j) => ({ id: `footer-${i}-${j}`, label: card.title, href: card.href })),
    }));
  const related = (footer?.related ?? []).map((link, i) => ({
    id: `footer-related-${i}`,
    label: link.children,
    href: link.href,
  }));
  return [...groups, ...related];
}


export function flattenSitemapHrefs(nodes: SitemapNode[]): string[] {
  const seen = new Set<string>();
  const walk = (list: SitemapNode[]) => {
    for (const node of list) {
      if (node.href && !node.external && node.href.startsWith("/")) {
        const path = node.href.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
        seen.add(path);
      }
      if (node.children) walk(node.children);
    }
  };
  walk(nodes);
  return Array.from(seen);
}

/**
 * Funde os dois objetos de navegação do header (`topLevelLinks` e `dropdowns`)
 * numa única árvore de sitemap, respeitando as condições de cada item:
 * - `enabled === false` → removido (via `isEnabled`);
 * - `requiresAuth` com `isAuthenticated === false` → removido;
 * - `card.opensSubmenu` → o nó ganha os `children` do submenu correspondente (recursivo);
 * - `href === "#"` (abre submenu, não navega) → `href` fica `undefined` (nó de secção).
 */
export function buildSitemap(
  data: Pick<HeaderNavigationData, "topLevelLinks" | "dropdowns">,
  isAuthenticated = false
): SitemapNode[] {
  const { topLevelLinks = [], dropdowns = [] } = data;
  const nodes: SitemapNode[] = [];

  // top-level links → nós folha
  for (const link of topLevelLinks) {
    if (!isEnabled(link, isAuthenticated)) continue;
    nodes.push({
      id: link.id ?? link.href,
      label: link.label,
      href: link.href,
      external: link.external ?? undefined,
    });
  }

  // dropdowns → secção (root) + cards (com submenu aninhado)
  for (const d of dropdowns) {
    if (!d.root || !isEnabled(d.root, isAuthenticated)) continue;
    const children = (d.root.cards ?? [])
      .filter((c) => isEnabled(c, isAuthenticated))
      .map((c) => cardToNode(c, d.submenus ?? [], isAuthenticated));
    nodes.push({ id: d.root.id, label: d.root.label, children });
  }

  return nodes;
}
