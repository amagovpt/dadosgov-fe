/**
 * "Preferências de cookies" reopens the Usercentrics consent panel, so a visitor
 * can change their choice at any time. It sits first in the footer's bottom row,
 * before the legal links (validated with UX/Ágora), and only renders when the
 * CMP is configured: without it the link would do nothing.
 */

import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ptFooter from "@/locales/pt/footer.json";
import type { Footer as FooterType } from "@/service/types/header/footer";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => (ptFooter as Record<string, string>)[key] ?? key,
  }),
}));

vi.mock("@/hooks/useLocalizedHref", () => ({
  useLocalizedHref: () => (href: string) => `/pt${href}`,
}));

vi.mock("next/image", () => ({
  default: ({ alt }: { alt: string }) => React.createElement("img", { alt }),
}));

import Footer from "../Footer";

const data: FooterType = {
  title: "dados.gov",
  brands: [],
  description: "",
  groups: [],
  logos: [],
  social: [],
  related: [
    { children: "Termos e Condições", href: "https://example.test/termos" },
    { children: "Política de Privacidade", href: "https://example.test/privacidade" },
  ],
  copyright: "© dados.gov",
};

let container: HTMLDivElement;
let root: Root;

function render(showCookiePreferences?: boolean) {
  act(() => {
    root.render(React.createElement(Footer, { data, showCookiePreferences }));
  });
}

function cookieLink(): HTMLAnchorElement | undefined {
  return Array.from(container.querySelectorAll("a")).find(
    (a) => a.textContent?.trim() === ptFooter.cookiePreferences
  );
}

beforeEach(() => {
  // The DS Anchor reads matchMedia on click; jsdom does not implement it.
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }))
  );
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  delete window.__ucCmp;
  vi.unstubAllGlobals();
});

describe("Footer cookie preferences link", () => {
  it("renders first, before the legal links", () => {
    render(true);

    const link = cookieLink();
    expect(link).toBeDefined();

    const terms = Array.from(container.querySelectorAll("a")).find(
      (a) => a.textContent?.trim() === "Termos e Condições"
    );
    expect(terms).toBeDefined();
    expect(
      link!.compareDocumentPosition(terms!) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it("is not rendered when the CMP is not configured", () => {
    render(false);
    expect(cookieLink()).toBeUndefined();
  });

  it("opens the Usercentrics second layer without navigating", () => {
    const showSecondLayer = vi.fn();
    window.__ucCmp = { showSecondLayer };
    render(true);

    const event = new MouseEvent("click", { bubbles: true, cancelable: true });
    act(() => {
      cookieLink()!.dispatchEvent(event);
    });

    expect(showSecondLayer).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(true);
  });

  it("does not throw when the CMP has not loaded yet", () => {
    render(true);
    expect(() =>
      act(() => {
        cookieLink()!.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
      })
    ).not.toThrow();
  });
});
