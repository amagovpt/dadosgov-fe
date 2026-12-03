"use client";

import { useCallback, useMemo, useRef } from "react";
import { Toggle, ToggleGroup } from "@ama-pt/agora-design-system";
import { useTranslation } from "react-i18next";
import { buildPageUrl, Pagination } from "@/components/Pagination";
import { Hero } from "@/components/Shared/Hero";
import { Datastories, DataStoriesPage } from "@/service/types/datastories/datastories";
import { formatHtmlParagraphs } from "@/utils/formatHtmlParagraphs";
import { formatPortalDate } from "@/utils/formatDate";
import {
  DATA_STORIES_PAGE_SIZE,
  DATA_STORIES_SORTS,
  getFeaturedDataStories,
  getLatestDataStoryDate,
} from "@/utils/dataStoriesListingQuery";
import { DataStoriesFilters } from "@/components/datastories/DataStoriesFilters";
import { DataStoryCard } from "@/components/datastories/DataStoryCard";
import { useDataStoriesListing } from "@/hooks/useDataStoriesListing";
import FoNoResults from "../common/FoNoResults";

interface DataStoriesClientProps {
  pageContent: DataStoriesPage;
  datastories: Datastories;
  views: Record<string, number> | null;
}

export default function DataStoriesClient({
  pageContent,
  datastories,
  views,
}: DataStoriesClientProps) {
  const { t, i18n } = useTranslation(["datastories", "common"]);
  const dateLocale = i18n.language === "en" ? "en" : "pt";
  const stories = useMemo(() => (Array.isArray(datastories) ? datastories : []), [datastories]);

  const resultsRef = useRef<HTMLDivElement>(null);
  const {
    activeFilters,
    activePage,
    handleFiltersChange,
    handleSearch,
    handleSortChange,
    pagedStories,
    searchQuery,
    setSearchQuery,
    sort,
    total,
  } = useDataStoriesListing({ stories, views });

  const featuredStories = useMemo(() => getFeaturedDataStories(stories), [stories]);
  const latestDate = getLatestDataStoryDate(stories);
  const updatedAt = latestDate ? formatPortalDate(latestDate, "dd.MM.yyyy", dateLocale) : "";

  const goToPage = useCallback(
    (page: number) => {
      if (page === activePage) return;
      window.history.pushState(null, "", buildPageUrl(page));

      const results = resultsRef.current;
      if (results && results.getBoundingClientRect().top < 0) {
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        results.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      }
    },
    [activePage]
  );

  return (
    <main className="flex w-full flex-col items-center bg-white">
      <Hero.Root>
        <Hero.Breadcrumb />
        <Hero.Content>
          <Hero.Title>{pageContent.hero.title}</Hero.Title>
          <Hero.Description description={formatHtmlParagraphs(pageContent.hero.description)} />
          {/* {updatedAt ? (
            <p className="mt-32 text-s-regular text-white">
              {t("common:updatedAt", { date: updatedAt })}
            </p>
          ) : null} */}
        </Hero.Content>
      </Hero.Root>

      {/* Featured */}
      {featuredStories.length > 0 && (
        <section
          aria-labelledby="datastories-featured-title"
          className="flex w-full justify-center bg-primary-600 py-64"
        >
          <div className="container flex flex-col gap-32">
            <h2 id="datastories-featured-title" className="text-xl-bold text-white">
              {t("featured")}
            </h2>
            <div className="grid grid-cols-1 gap-32 md:grid-cols-2 xl:grid-cols-3">
              {featuredStories.map((story) => (
                <DataStoryCard
                  key={story.slug}
                  story={story}
                  orientation="vertical"
                  views={views ? (views[story.slug] ?? 0) : undefined}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Listing */}
      <div className="container grid grid-cols-12 gap-32 py-64">
        <div className="col-span-12 lg:col-span-3">
          <DataStoriesFilters
            stories={stories}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSearch={handleSearch}
            selectedThemes={activeFilters.temas}
            onThemesChange={(temas) => handleFiltersChange({ temas })}
            views={views}
            selectedViewRanges={activeFilters.vistas}
            onViewRangesChange={(vistas) => handleFiltersChange({ vistas })}
          />
        </div>

        <div
          ref={resultsRef}
          className="col-span-12 flex scroll-mt-32 flex-col gap-24 lg:col-start-5 lg:col-span-8"
        >
          <div className="flex flex-col gap-16 border-b-2 border-neutral-200 pb-16">
            <div className="flex justify-end">
              <ToggleGroup
                multiple={false}
                value={[sort]}
                onChange={(value: string[]) => {
                  const selected = DATA_STORIES_SORTS.find((key) => key === value[0]);
                  if (selected && selected !== sort) handleSortChange(selected);
                }}
              >
                {DATA_STORIES_SORTS.map((key) => (
                  <Toggle
                    key={key}
                    value={key}
                    aria-label={t("sortBy", { label: t(`sort.${key}`) })}
                  >
                    {t(`sort.${key}`)}
                  </Toggle>
                ))}
              </ToggleGroup>
            </div>
          </div>

          <p className="text-right text-m-regular text-neutral-900" aria-live="polite">
            {t("common:results", { count: total })}
          </p>

          {/* Keyed by page so the new cards fade in instead of swapping in place. */}
          <div
            key={activePage}
            className="flex animate-fade-in flex-col gap-32 motion-reduce:animate-none"
          >
            {pagedStories.length > 0 ? (
              pagedStories.map((story) => (
                <DataStoryCard
                  key={story.slug}
                  story={story}
                  orientation="horizontal"
                  views={views ? (views[story.slug] ?? 0) : undefined}
                />
              ))
            ) : (
              <FoNoResults
                icon={pageContent.noResults.icon}
                title={pageContent.noResults.title}
                subtitle={pageContent.noResults.subtitle}
                description={pageContent.noResults.description}
              />
            )}
          </div>

          <div className="mt-32 w-full">
            <Pagination
              currentPage={activePage}
              totalItems={total}
              pageSize={DATA_STORIES_PAGE_SIZE}
              onPageChange={goToPage}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
