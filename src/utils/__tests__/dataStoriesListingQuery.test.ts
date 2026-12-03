import { describe, expect, it } from "vitest";
import { DataStoryMetadata } from "@/service/types/datastories/datastories";
import {
  countDataStoriesByViewRange,
  DATA_STORIES_VIEW_RANGES,
  filterDataStories,
  matchesViewRange,
  parseDataStoriesFilters,
  getFeaturedDataStories,
  getLatestDataStoryDate,
  parseDataStoriesSort,
  sortDataStories,
} from "../dataStoriesListingQuery";

const story = (slug: string, createdAt: string, theme = "t1", title = slug): DataStoryMetadata => ({
  slug,
  theme,
  organizationName: theme,
  title,
  description: "",
  image: [],
  createdAt,
  tags: { tag: "" },
});

const a = story("a", "2024-01-01", "emprego");
const b = story("b", "2025-03-31", "clima");
const c = story("c", "2024-06-15", "emprego");
const d = story("d", "2023-05-01", "fundos");
const stories = [a, b, c, d];
const slugs = (list: DataStoryMetadata[]) => list.map((entry) => entry.slug);

describe("parseDataStoriesSort", () => {
  it("defaults to relevance for missing or unknown values", () => {
    expect(parseDataStoriesSort(undefined)).toBe("relevancia");
    expect(parseDataStoriesSort("whatever")).toBe("relevancia");
  });

  it("keeps the known sorts", () => {
    expect(parseDataStoriesSort("recente")).toBe("recente");
    expect(parseDataStoriesSort("antigo")).toBe("antigo");
  });
});

describe("sortDataStories", () => {
  it("orders newest first for 'recente'", () => {
    expect(slugs(sortDataStories(stories, "recente"))).toEqual(["b", "c", "a", "d"]);
  });

  it("orders oldest first for 'antigo'", () => {
    expect(slugs(sortDataStories(stories, "antigo"))).toEqual(["d", "a", "c", "b"]);
  });

  it("orders by views for 'relevancia', newest first on ties and missing counts", () => {
    const views = { a: 10, c: 240, d: 10 };
    expect(slugs(sortDataStories(stories, "relevancia", views))).toEqual(["c", "a", "d", "b"]);
  });

  it("falls back to newest first for 'relevancia' while views are unknown", () => {
    expect(slugs(sortDataStories(stories, "relevancia", null))).toEqual(["b", "c", "a", "d"]);
  });

  it("does not mutate the input", () => {
    const input = [...stories];
    sortDataStories(input, "antigo");
    expect(input).toEqual(stories);
  });
});

describe("filterDataStories", () => {
  it("keeps every story when no theme is selected", () => {
    expect(filterDataStories(stories, "", { temas: [], vistas: [] })).toHaveLength(4);
  });

  it("keeps stories from any of the selected themes", () => {
    const filters = { temas: ["emprego", "fundos"], vistas: [] };
    expect(slugs(filterDataStories(stories, "", filters))).toEqual([
      "a",
      "c",
      "d",
    ]);
  });

  it("combines the keyword with the themes", () => {
    const titled = [story("x", "2024-01-01", "emprego", "Trabalhadores da AP"), ...stories];
    const filters = { temas: ["emprego"], vistas: [] };
    expect(slugs(filterDataStories(titled, "trabalhadores", filters))).toEqual([
      "x",
    ]);
  });
});

describe("view ranges", () => {
  const range = (id: string) => DATA_STORIES_VIEW_RANGES.find((entry) => entry.id === id)!;
  // a: 0 (missing from the metrics), b: 99, c: 100, d: 10 000
  const views = { b: 99, c: 100, d: 10000 };

  it("puts each count in exactly one range, edges included", () => {
    expect(matchesViewRange(0, range("0"))).toBe(true);
    expect(matchesViewRange(99, range("1-99"))).toBe(true);
    expect(matchesViewRange(100, range("1-99"))).toBe(false);
    expect(matchesViewRange(100, range("100-999"))).toBe(true);
    expect(matchesViewRange(9999, range("1000-9999"))).toBe(true);
    expect(matchesViewRange(10000, range("10000+"))).toBe(true);
    [0, 1, 99, 100, 999, 1000, 9999, 10000, 123456].forEach((count) => {
      expect(DATA_STORIES_VIEW_RANGES.filter((entry) => matchesViewRange(count, entry))).toHaveLength(1);
    });
  });

  it("joins the selected ranges with OR", () => {
    const filters = { temas: [], vistas: ["0", "10000+"] };
    expect(slugs(filterDataStories(stories, "", filters, views))).toEqual(["a", "d"]);
  });

  it("combines the ranges with the themes", () => {
    const filters = { temas: ["emprego"], vistas: ["100-999"] };
    expect(slugs(filterDataStories(stories, "", filters, views))).toEqual(["c"]);
  });

  it("ignores the ranges while the counts are unknown", () => {
    const filters = { temas: [], vistas: ["10000+"] };
    expect(filterDataStories(stories, "", filters, null)).toHaveLength(4);
  });

  it("counts a story missing from the metrics as 0 views", () => {
    expect(countDataStoriesByViewRange(stories, views)).toEqual({
      "0": 1,
      "1-99": 1,
      "100-999": 1,
      "1000-9999": 0,
      "10000+": 1,
    });
  });
});

describe("parseDataStoriesFilters", () => {
  const parse = (qs: string) => parseDataStoriesFilters(new URLSearchParams(qs), stories);

  it("reads repeated tema and visualizacoes params", () => {
    expect(parse("tema=emprego&tema=clima&visualizacoes=0&visualizacoes=1-99")).toEqual({
      temas: ["emprego", "clima"],
      vistas: ["0", "1-99"],
    });
  });

  it("drops themes no story has and malformed ranges, and repeated values", () => {
    expect(parse("tema=inexistente&tema=fundos&tema=fundos&visualizacoes=5-10")).toEqual({
      temas: ["fundos"],
      vistas: [],
    });
  });

  it("returns empty filters without params", () => {
    expect(parse("q=pandemia&page=2")).toEqual({ temas: [], vistas: [] });
  });
});

describe("featured and latest date", () => {
  it("returns the three most recent stories", () => {
    expect(slugs(getFeaturedDataStories(stories))).toEqual(["b", "c", "a"]);
  });

  it("returns the newest createdAt, or null without stories", () => {
    expect(getLatestDataStoryDate(stories)).toBe("2025-03-31");
    expect(getLatestDataStoryDate([])).toBeNull();
  });
});
