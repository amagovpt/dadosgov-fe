"use client";

import { twMerge } from "tailwind-merge";
import { InfoBlock } from "../../InfoBlock";
import Section from "../../Section";
import { ImageAsideSection } from "@/service/types/datastories/datastory";
import { formatHtmlParagraphs } from "@/utils/formatHtmlParagraphs";

export type ImageAsideSectionI = Omit<ImageAsideSection, "schemaName"> & { className?: string };

export default function ImageAside({
  id,
  title,
  description,
  image,
  className,
}: ImageAsideSectionI) {
  const url = image?.[0];

  return (
    <Section
      id={id}
      className={twMerge(
        "flex flex-col items-center justify-center gap-32 bg-primary-100 py-64 lg:flex-row",
        className
      )}
    >
      <InfoBlock.Root className="flex flex-col gap-32 lg:flex-row">
        <InfoBlock.Header className="w-full gap-16 lg:grow">
          <InfoBlock.Title
            titleLevel="h2"
            title={title}
            className="text-2xl font-bold text-neutral-900"
          />
          <InfoBlock.Description
            className="text-m-light whitespace-pre-wrap text-black"
            description={formatHtmlParagraphs(description, "text-neutral-900") as string[]}
          />
        </InfoBlock.Header>

        {url && (
          <InfoBlock.Content className="flex w-full lg:grow">
            <div className="h-full w-full">
              <img src={String(url)} alt="---" className="h-full w-full object-contain" />
            </div>
          </InfoBlock.Content>
        )}
      </InfoBlock.Root>
    </Section>
  );
}
