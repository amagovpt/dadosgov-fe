export const dynamic = "force-dynamic";

import SimpleCardImage from "@/components/Primitives/Cards/SimpleCardImage";
import apolloClient from "@/service/utils/apollo-client";
import { getCoursesPage } from "@/service/queries/courses/courses";
import { flattenData } from "@/utils/flattenObject";
import { PageCourses } from "@/service/types/courses";
import dayjs from "dayjs";
import { formatHtmlParagraphs } from "@/utils/formatHtmlParagraphs";
import { getAssets } from "@/utils/getAssets";
import initTranslations from "@/app/i18n";
import { Hero } from "@/components/Shared/Hero";
import { Typograph } from "@/components/Shared/Generics/Typograph";
import { MiniCoursesSection } from "@/components/Learn/MiniCoursesSection";
import ButtonNavigate from "@/components/Primitives/ButtonNavigate";

export default async function page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { t } = await initTranslations({ locale, namespaces: ["learning"] });
  const { data, error } = await apolloClient.query<{
    findPageCursosSingleton: {
      data: Record<string, unknown>;
    };
  }>({
    query: getCoursesPage(locale),
  });

  if (!data && error) {
    console.error("Error fetching courses page data:", error);
    return <div>{t("errorLoading")}</div>;
  }

  const { hero, miniCourses, otherCourses } = flattenData(
    data?.findPageCursosSingleton?.data || {}
  ) as unknown as PageCourses;

  return (
    <main className="h-full w-full">
      <Hero.Root>
        <Hero.Breadcrumb />
        <Hero.Content>
          <Hero.Title>{hero?.title}</Hero.Title>
          <Hero.Description
            description={
              <div className="flex flex-col gap-32">
                {formatHtmlParagraphs(hero?.description)}
                {/* hero.updatedAt && (
                  <Typograph tag="p" className="text-m-regular">
                    {hero.updatedAt ? (
                      t("updatedAt", { date: dayjs(hero.updatedAt).format("DD.MM.YYYY") })
                    ) : (
                      <span className="text-m-bold">{t("dateUnavailable")}</span>
                    )}
                  </Typograph>
                ) */}
              </div>
            }
          />
        </Hero.Content>
      </Hero.Root>

      <MiniCoursesSection
        title={formatHtmlParagraphs(miniCourses.title)}
        description={formatHtmlParagraphs(miniCourses.description)}
        courses={miniCourses.courses.map((course) => ({
          id: course.id,
          title: course.title,
          imageSrc: course.cover?.[0] ? getAssets(course.cover[0].id) : "/card-full-image.png",
          publishedAtLabel: t("publishedAt", {
            date: dayjs(course.updatedAt).format("DD.MM.YYYY"),
          }),
          href: `/recursos/aprender/minicursos/${course.id}`,
          anchorLabel: t("viewMiniCourse"),
        }))}
        anchor={miniCourses.anchor}
      />

      <section className="flex items-center justify-center pt-64">
        <div className="container flex flex-col items-center justify-center gap-32">
          <div className="flex w-full max-w-xl flex-col gap-32 self-start text-primary-900">
            <h2 className="text-xl-bold">{otherCourses.title}</h2>
            <div>
              <span className="">{formatHtmlParagraphs(otherCourses.description)}</span>
            </div>
          </div>

          {otherCourses.courses.length > 0 && (
            <div className="grid h-full w-full grid-cols-12 gap-32 py-32">
              {otherCourses.courses.map((course, index) => (
                <div className="bg-wihte col-span-12 lg:col-span-4" key={index}>
                  <SimpleCardImage
                    {...{
                      img: {
                        src:
                          course.image && course.image[0].id
                            ? getAssets(course.image[0].id)
                            : "courses/academia_portugal.png",
                        alt: "Academia Portugal Digital",
                      },
                      title: course.title,
                      description: formatHtmlParagraphs(course.description),
                      link: {
                        href: course.anchor?.href ?? "#",
                        text: course.anchor?.children ?? "",
                      },
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          <ButtonNavigate
            href={
              otherCourses?.anchor?.href ??
              "https://academiaportugaldigital.pt/cursos?areaId=&competenceLevelId=&duration=&language=&partner=&target=&state=&isRecommended=&textSearch=&page=1"
            }
            variant="primary"
            appearance="link"
            trailingIcon={otherCourses?.anchor?.icon ?? "agora-line-external-link"}
            trailingIconHover={otherCourses?.anchor?.icon ?? "agora-line-external-link"}
            hasIcon={true}
            className="mb-96 self-start"
          >
            {otherCourses?.anchor?.children ?? t("viewAllCourses")}
          </ButtonNavigate>
        </div>
      </section>
    </main>
  );
}
