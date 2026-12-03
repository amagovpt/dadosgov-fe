"use client";

import { useMemo, type KeyboardEvent } from "react";
import { Checkbox } from "@ama-pt/agora-design-system";
import InputSearch from "@/components/Primitives/InputSearch";
import {
  AdvancedFilterGroup,
  AdvancedFiltersSidebar,
} from "@/components/filters/AdvancedFiltersSidebar";
import { Datastories } from "@/service/types/datastories/datastories";
import {
  countDataStoriesByViewRange,
  DATA_STORIES_VIEW_RANGES,
  DataStoriesViewRange,
  filterDataStories,
} from "@/utils/dataStoriesListingQuery";
import { toggleSelection } from "@/utils/filterUtils";
import { useTranslation } from "react-i18next";

const VIEW_RANGES_PARAM = "vistas";
const NO_SEARCH_QUERIES: Record<string, string> = {};
const noop = () => {};

interface DataStoriesFiltersProps {
  stories: Datastories;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearch: () => void;
  selectedThemes: string[];
  onThemesChange: (themes: string[]) => void;
  views: Record<string, number> | null;
  selectedViewRanges: string[];
  onViewRangesChange: (ranges: string[]) => void;
}

export function DataStoriesFilters({
  stories,
  searchQuery,
  onSearchChange,
  onSearch,
  selectedThemes,
  onThemesChange,
  views,
  selectedViewRanges,
  onViewRangesChange,
}: DataStoriesFiltersProps) {
  const { t, i18n } = useTranslation("datastories");

  const themeOptions = useMemo(() => {
    const options = new Map<string, string>();
    (Array.isArray(stories) ? stories : []).forEach((story) => {
      if (story.theme && !options.has(story.theme)) {
        options.set(story.theme, story.organizationName || story.theme);
      }
    });
    return [...options.entries()]
      .map(([id, label]) => ({ id, label }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [stories]);

  const viewGroup = useMemo<AdvancedFilterGroup | null>(() => {
    if (!views) return null;
    const visible = filterDataStories(stories, searchQuery, { temas: selectedThemes, vistas: [] });
    const counts = countDataStoriesByViewRange(visible, views);
    const format = (value: number) => value.toLocaleString(i18n.language);
    const label = (range: DataStoriesViewRange) => {
      if (range.max === 0) return t("filters.views.none");
      if (range.max === Infinity) return t("filters.views.atLeast", { min: format(range.min) });
      return t("filters.views.between", { min: format(range.min), max: format(range.max) });
    };
    const data = DATA_STORIES_VIEW_RANGES
      .filter((range) => counts[range.id] > 0 || selectedViewRanges.includes(range.id))
      .map((range) => ({ id: range.id, name: `${label(range)} (${counts[range.id]})` }));
    return data.length > 0
      ? { name: t("filters.views.views"), param: VIEW_RANGES_PARAM, data }
      : null;
  }, [i18n.language, searchQuery, selectedThemes, selectedViewRanges, stories, t, views]);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      onSearch();
    }
  };

  return (
    <aside className="flex flex-col gap-48">
      <div className="flex flex-col gap-16 [&_.input-search-label]:text-l-bold [&_.input-search-label]:text-neutral-900 [&_.input-search-label]:text-nowrap">
        <InputSearch
          id="datastories-search"
          label={t("searchByKeyword")}
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          onKeyDown={handleKeyDown}
        />
      </div>

      {(themeOptions.length > 0 || viewGroup) && (
        <div className="flex flex-col gap-16">
          <h2 className="text-l-bold text-neutral-900">{t("filter")}</h2>
          {themeOptions.length > 0 && (
            <fieldset className="flex flex-col gap-16">
              <legend className="mb-16 text-m-bold text-neutral-900">
                {t("filters.themes.themes")}
              </legend>
              {themeOptions.map((option) => (
                <Checkbox
                  key={option.id}
                  id={`datastory-theme-${encodeURIComponent(option.id)}`}
                  name="temas"
                  value={option.id}
                  label={option.label}
                  checked={selectedThemes.includes(option.id)}
                  onChange={() => onThemesChange(toggleSelection(selectedThemes, option.id))}
                />
              ))}
            </fieldset>
          )}
          {viewGroup && (
            <div className="mt-16">
              <AdvancedFiltersSidebar
                groups={[viewGroup]}
                searchQueries={NO_SEARCH_QUERIES}
                getActiveValues={() => selectedViewRanges}
                onToggleValue={(_, value) =>
                  onViewRangesChange(toggleSelection(selectedViewRanges, value))
                }
                onSearchChange={noop}
                checkboxIdPrefix="datastory"
              />
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
