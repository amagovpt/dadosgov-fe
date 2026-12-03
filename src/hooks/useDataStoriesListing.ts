"use client";

import { useCallback, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Datastories } from "@/service/types/datastories/datastories";
import { DataStoriesFilterState } from "@/service/types/datastories/filters";
import { useListingUrlState } from "@/hooks/useListingUrlState";
import { useSearchFilterUrlSync } from "@/hooks/useSearchFilterUrlSync";
import {
  DATA_STORIES_PAGE_SIZE,
  DATA_STORIES_THEME_PARAM,
  DATA_STORIES_VIEWS_PARAM,
  DataStoriesSort,
  DEFAULT_DATA_STORIES_SORT,
  filterDataStories,
  paginateDataStories,
  parseDataStoriesFilters,
  parseDataStoriesSort,
  sortDataStories,
} from "@/utils/dataStoriesListingQuery";

interface UseDataStoriesListingArgs {
  stories: Datastories;
  views: Record<string, number> | null;
}

export function useDataStoriesListing({ stories, views }: UseDataStoriesListingArgs) {
  const searchParams = useSearchParams();
  const currentQuery = searchParams.get("q") ?? "";
  const sort = parseDataStoriesSort(searchParams.get("sort"));
  const { buildUrl, activePage } = useListingUrlState(1);

  const paramsKey = searchParams.toString();
  const activeFilters = useMemo(
    () => parseDataStoriesFilters(new URLSearchParams(paramsKey), stories),
    [paramsKey, stories]
  );

  const replaceWith = useCallback(
    (overrides: Parameters<typeof buildUrl>[0]) => {
      window.history.replaceState(null, "", buildUrl(overrides));
    },
    [buildUrl]
  );

  const handleFiltersChange = useCallback(
    (patch: Partial<DataStoriesFilterState>) => {
      const next = { ...activeFilters, ...patch };
      replaceWith({
        [DATA_STORIES_THEME_PARAM]: next.temas,
        [DATA_STORIES_VIEWS_PARAM]: next.vistas,
        page: 1,
      });
    },
    [activeFilters, replaceWith]
  );

  const onSearchNavigate = useCallback(
    (query: string) => {
      replaceWith({ q: query || null, page: 1 });
    },
    [replaceWith]
  );

  const { searchQuery, setSearchQuery, handleSearch } = useSearchFilterUrlSync({
    currentQuery,
    onSearchNavigate,
  });

  const handleSortChange = useCallback(
    (next: DataStoriesSort) => {
      replaceWith({ sort: next === DEFAULT_DATA_STORIES_SORT ? null : next, page: 1 });
    },
    [replaceWith]
  );

  const filteredStories = useMemo(
    () => filterDataStories(stories, searchQuery, activeFilters, views),
    [activeFilters, searchQuery, stories, views]
  );
  const sortedStories = useMemo(
    () => sortDataStories(filteredStories, sort, views),
    [filteredStories, sort, views]
  );
  const pagedStories = useMemo(
    () => paginateDataStories(sortedStories, activePage, DATA_STORIES_PAGE_SIZE),
    [activePage, sortedStories]
  );

  return {
    activeFilters,
    activePage,
    handleFiltersChange,
    handleSearch,
    handleSortChange,
    pagedStories,
    searchQuery,
    setSearchQuery,
    sort,
    total: sortedStories.length,
  };
}
