import DataStoriesClient from "@/components/datastories/DataStoriesClient";
import { fetchDatastoriesViews } from "@/service/api/datastories";
import { getDataStories, getDataStoriesMetadata } from "@/service/queries/datastories/datastories";
import { serverForwardedHeaders } from "@/service/utils/serverForwardedHeaders";
import { stripHtmlTags } from "@/utils/htmlToParagraphs";
import { Metadata } from "next";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  try {
    const metadata = await getDataStoriesMetadata(locale);
    return {
      title: metadata.title,
      description: stripHtmlTags(metadata.description),
    };
  } catch (error) {
    // Fall back to the layout's default title/description rather than failing
    // the whole page render when the CMS is unreachable.
    console.error("Error fetching datastories metadata:", error);
    return {};
  }
}

export default async function DataStoriesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const { pageContent, datastories } = await getDataStories(locale);
  const views = await fetchDatastoriesViews(
    datastories.map((story) => story.slug),
    await serverForwardedHeaders()
  );

  return <DataStoriesClient pageContent={pageContent} datastories={datastories} views={views} />;
}
