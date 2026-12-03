/**
 * Public origin of the current request (`https://dados.gov.pt`), built from the
 * forwarded host so one image serves dev/tst/ppr/prd with the right URLs.
 * Always `https`, as in the pt-frontend sitemap: the portal is only published over TLS.
 *
 * Accepts any `Headers`-like store: the `headers()` result in metadata routes, or
 * `request.headers` in route handlers.
 */
export function getSiteUrl(store: Pick<Headers, "get">): string {
  const host = store.get("x-forwarded-host") || store.get("host") || "localhost:3000";
  return `https://${host.split(",")[0].trim()}`;
}
