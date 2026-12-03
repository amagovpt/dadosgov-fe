import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { fetchDatastoriesViews } from "@/service/api/datastories";
import { SKIP_GLOBAL_ERROR_HANDLING } from "@/service/utils/apiErrorPolicy";

describe("fetchDatastoriesViews", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("asks for every slug in one request and maps the answer by slug", async () => {
    const payload = {
      data: [
        { slug: "orcamento", metrics: { views: 3 } },
        { slug: "ambiente/ar", metrics: { views: 0 } },
      ],
    };
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(payload)));
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchDatastoriesViews(["orcamento", "ambiente/ar"])).resolves.toEqual({
      orcamento: 3,
      "ambiente/ar": 0,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const url = new URL(fetchMock.mock.calls[0][0], "http://localhost");
    expect(url.pathname).toBe("/api/1/datastories/");
    expect(url.searchParams.get("slugs")).toBe("orcamento,ambiente/ar");
  });

  it("relays the forwarded headers of a Server Component call", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ data: [] })));
    vi.stubGlobal("fetch", fetchMock);
    const forwarded = { "X-Forwarded-For": "203.0.113.7" };

    await fetchDatastoriesViews(["orcamento"], forwarded);
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ cache: "no-store", headers: forwarded });
  });

  // On the server the global policy turns a failed backend call into the error page; the
  // counters are optional, so this call must stay out of it and carry its own timeout.
  it("opts out of the global error policy and sets a timeout", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ data: [] })));
    vi.stubGlobal("fetch", fetchMock);

    await fetchDatastoriesViews(["orcamento"]);
    const init = fetchMock.mock.calls[0][1];
    expect(init[SKIP_GLOBAL_ERROR_HANDLING]).toBe(true);
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it("returns null when the request times out", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new DOMException("The operation timed out.", "TimeoutError"))
    );

    await expect(fetchDatastoriesViews(["orcamento"])).resolves.toBeNull();
  });

  it("does not call the backend for an empty list", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchDatastoriesViews([])).resolves.toEqual({});
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns null when the backend answers with an error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 400 })));

    await expect(fetchDatastoriesViews(["bad slug"])).resolves.toBeNull();
    expect(console.error).toHaveBeenCalled();
  });

  it("returns null when the request fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("ECONNREFUSED")));

    await expect(fetchDatastoriesViews(["orcamento"])).resolves.toBeNull();
  });
});
