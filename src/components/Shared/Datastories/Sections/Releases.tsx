"use client";

import { twMerge } from "tailwind-merge";
import { InfoBlock } from "../../InfoBlock";
import Section from "../../Section";
import { ReleaseItem, ReleasesSection } from "@/service/types/datastories/datastory";
import { formatHtmlParagraphs } from "@/utils/formatHtmlParagraphs";

function Item({ date, description }: ReleaseItem) {
  return (
    <>
      <div className="text-m-bold text-neutral-900">{date}</div>
      <div className="text-m-regular text-neutral-900">
        {formatHtmlParagraphs(description, "text-m-regular text-neutral-900") as string[]}
      </div>
    </>
  );
}

export type ReleasesSectionI = Omit<ReleasesSection, "schemaName"> & { className?: string };

export default function Releases({
  id,
  title,
  description,
  releases,
  className,
}: ReleasesSectionI) {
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

        <InfoBlock.Content className="flex flex-col gap-16 lg:grow">
          <div className="flex max-w-[352px] flex-col gap-16 lg:self-center">
            <InfoBlock.Title
              titleLevel="h3"
              title={releases.title}
              className="text-m-bold text-primary-600"
            />
            {releases.items && (
              <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-32 gap-y-16">
                {releases.items.map((item, index) => {
                  return <Item key={`section-item-${index}`} {...item} />;
                })}
              </div>
            )}
          </div>
        </InfoBlock.Content>
      </InfoBlock.Root>
    </Section>
  );
}
