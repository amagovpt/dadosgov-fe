export const dynamic = "force-dynamic";
import HeroCourses from "@/components/Learn/Hero";
import apolloClient from "@/service/utils/apollo-client";
import { flattenData } from "@/utils/flattenObject";
import { getMiniCoursesPages } from "@/service/queries/courses/minicourses";
import { PageMiniCourses } from "@/service/types/courses";
import { getAssets } from "@/utils/getAssets";
import MiniCoursesResult from "@/components/Learn/mini-courses/MiniCoursesResult";
import initTranslations from "@/app/i18n";
import { Hero } from "@/components/Shared/Hero";
import { formatHtmlParagraphs } from "@/utils/formatHtmlParagraphs";

export default async function Page({
  searchParams,
  params,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
  params: Promise<{ locale: string }>;
}) {
  const { page, q } = await searchParams;
  const { locale } = await params;
  const { t } = await initTranslations({ locale, namespaces: ["learning"] });
  const currentPage = Math.max(1, parseInt(page ?? "1", 10));

  const { data, error } = await apolloClient.query<{
    findPageMinicursosSingleton: {
      data: Record<string, unknown>;
    };
  }>({
    query: getMiniCoursesPages(locale),
  });

  if (!data && error) {
    console.error("Error fetching courses page data:", error);
    return <div>{t("errorLoading")}</div>;
  }

  const { hero, minicursos } = flattenData(
    data?.findPageMinicursosSingleton?.data || {}
  ) as unknown as PageMiniCourses;

  const PAGE_SIZE = 4;
  const searchQuery = q?.trim().toLowerCase() ?? "";
  const filteredCourses = searchQuery
    ? minicursos.filter(
        (c) =>
          c.title.toLowerCase().includes(searchQuery) ||
          c.description.toLowerCase().includes(searchQuery)
      )
    : minicursos;

  return (
    <main className="flex flex-col gap-32">
      <Hero.Root>
        <Hero.Breadcrumb />
        <Hero.Content>
          <Hero.Title>{hero?.title}</Hero.Title>
          <Hero.Description
            description={
              <div className="flex flex-col gap-32">{formatHtmlParagraphs(hero?.description)}</div>
            }
          />
        </Hero.Content>
      </Hero.Root>

      <div className="flex items-center justify-center">
        <div className="container">
          <div className="grid grid-cols-1 gap-y-32 xl:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] xl:gap-x-128">
            {/* Search + sort sidebar and results area */}
            <MiniCoursesResult
              filteredCourses={filteredCourses}
              currentPage={currentPage}
              PAGE_SIZE={PAGE_SIZE}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
