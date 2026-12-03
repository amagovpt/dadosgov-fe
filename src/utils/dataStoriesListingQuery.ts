import { Datastories } from "@/service/types/datastories/datastories";
import { DataStoriesFilterState } from "@/service/types/datastories/filters";

export const DATA_STORIES_PAGE_SIZE = 8;
export const FEATURED_DATA_STORIES_COUNT = 3;

export const DATA_STORIES_SORTS = ["relevancia", "recente", "antigo"] as const;
export type DataStoriesSort = (typeof DATA_STORIES_SORTS)[number];
export const DEFAULT_DATA_STORIES_SORT: DataStoriesSort = "relevancia";

export function parseDataStoriesSort(value?: string | null): DataStoriesSort {
  return DATA_STORIES_SORTS.includes(value as DataStoriesSort)
    ? (value as DataStoriesSort)
    : DEFAULT_DATA_STORIES_SORT;
}

function createdAtTime(dateStr: string): number {
  const time = new Date(dateStr).getTime();
  return Number.isNaN(time) ? 0 : time;
}

const newestFirst = (a: { createdAt: string }, b: { createdAt: string }) =>
  createdAtTime(b.createdAt) - createdAtTime(a.createdAt);

/** Fixed view-count ranges for the "Visualizações" filter; `max` is inclusive. */
export const DATA_STORIES_VIEW_RANGES = [
  { id: "0", min: 0, max: 0 },
  { id: "1-99", min: 1, max: 99 },
  { id: "100-999", min: 100, max: 999 },
  { id: "1000-9999", min: 1000, max: 9999 },
  { id: "10000+", min: 10000, max: Infinity },
] as const;
export type DataStoriesViewRange = (typeof DATA_STORIES_VIEW_RANGES)[number];

export function matchesViewRange(views: number, range: DataStoriesViewRange): boolean {
  return views >= range.min && views <= range.max;
}

const viewsOf = (views: Record<string, number>, slug: string) => views[slug] ?? 0;

/** URL params of the sidebar filters, repeated once per value (`?tema=a&tema=b`). */
export const DATA_STORIES_THEME_PARAM = "tema";
export const DATA_STORIES_VIEWS_PARAM = "visualizacoes";

/**
 * Reads the sidebar filters from the URL. Unknown values (a theme no story has any more, a
 * malformed range) are dropped: an old link must never leave an active filter with no checkbox
 * to untick it.
 */
export function parseDataStoriesFilters(
  params: URLSearchParams,
  stories: Datastories
): DataStoriesFilterState {
  const themes = new Set((Array.isArray(stories) ? stories : []).map((story) => story.theme));
  const ranges = new Set<string>(DATA_STORIES_VIEW_RANGES.map((range) => range.id));
  const unique = (values: string[]) => [...new Set(values)];
  return {
    temas: unique(params.getAll(DATA_STORIES_THEME_PARAM)).filter((id) => themes.has(id)),
    vistas: unique(params.getAll(DATA_STORIES_VIEWS_PARAM)).filter((id) => ranges.has(id)),
  };
}

export function filterDataStories(
  stories: Datastories,
  query: string,
  activeFilters: DataStoriesFilterState,
  views: Record<string, number> | null = null
): Datastories {
  const safeStories = Array.isArray(stories) ? stories : [];
  const normalizedQuery = query.trim().toLowerCase();
  const ranges = DATA_STORIES_VIEW_RANGES.filter((range) =>
    activeFilters.vistas.includes(range.id)
  );

  return safeStories.filter((story) => {
    if (
      normalizedQuery &&
      !story.title.toLowerCase().includes(normalizedQuery) &&
      !story.description.toLowerCase().includes(normalizedQuery)
    ) {
      return false;
    }

    if (activeFilters.temas.length > 0 && !activeFilters.temas.includes(story.theme)) {
      return false;
    }

    if (
      views &&
      ranges.length > 0 &&
      !ranges.some((range) => matchesViewRange(viewsOf(views, story.slug), range))
    ) {
      return false;
    }

    return true;
  });
}

export function countDataStoriesByViewRange(
  stories: Datastories,
  views: Record<string, number>
): Record<string, number> {
  const counts = Object.fromEntries(DATA_STORIES_VIEW_RANGES.map((range) => [range.id, 0]));
  stories.forEach((story) => {
    const range = DATA_STORIES_VIEW_RANGES.find((entry) =>
      matchesViewRange(viewsOf(views, story.slug), entry)
    );
    if (range) counts[range.id] += 1;
  });
  return counts;
}

export function sortDataStories(
  stories: Datastories,
  sort: DataStoriesSort = DEFAULT_DATA_STORIES_SORT,
  views: Record<string, number> | null = null
): Datastories {
  const sorted = [...stories];
  if (sort === "antigo") return sorted.sort((a, b) => newestFirst(b, a));
  if (sort === "relevancia" && views) {
    return sorted.sort(
      (a, b) => (views[b.slug] ?? 0) - (views[a.slug] ?? 0) || newestFirst(a, b)
    );
  }
  return sorted.sort(newestFirst);
}

export function paginateDataStories(
  stories: Datastories,
  page: number,
  pageSize = DATA_STORIES_PAGE_SIZE
): Datastories {
  return stories.slice((page - 1) * pageSize, page * pageSize);
}

export function getFeaturedDataStories(
  stories: Datastories,
  count = FEATURED_DATA_STORIES_COUNT
): Datastories {
  const safeStories = Array.isArray(stories) ? stories : [];
  return [...safeStories].sort(newestFirst).slice(0, count);
}

export function getLatestDataStoryDate(stories: Datastories): string | null {
  return getFeaturedDataStories(stories, 1)[0]?.createdAt ?? null;
}
