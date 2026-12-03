"use client";

import { twMerge } from "tailwind-merge";
import { InfoBlock } from "../../InfoBlock";
import Section from "../../Section";
import { CardsLinkSection } from "@/service/types/datastories/datastory";
import { formatHtmlParagraphs } from "@/utils/formatHtmlParagraphs";
import { Typograph } from "../../Generics/Typograph";
import IconComponent from "@/components/Primitives/IconComponent";
import { Card } from "@/service/types/shared/common";
import Link from "next/link";
import Icon from "@/components/Primitives/Icon";

function CardLink({ icon, title, description, anchor }: Card) {
  return (
    <div className="flex w-full flex-col gap-16 rounded-8 p-32">
      <div className="h-fit w-fit rounded-8 border-2 border-primary-600 p-16">
        <IconComponent name={icon} className="h-24 w-24" color="#034AD8" />
      </div>
      <div className="flex flex-col gap-8">
        <Typograph tag="span" className="text-l-bold text-neutral-900">
          {title}
        </Typograph>
        <Typograph tag="p" className="text-m-regular text-neutral-900">
          {formatHtmlParagraphs(description) as string[]}
        </Typograph>
      </div>
      <Link href={anchor}>
        <Icon name="agora-line-arrow-right-circle" color="#034AD8" />
      </Link>
    </div>
  );
}

export type CardsLinksI = Omit<CardsLinkSection, "schemaName"> & { className?: string };

export default function CardsLinks({ id, title, description, cardsLinks, className }: CardsLinksI) {
  console.log("cardsLinks", cardsLinks);

  return (
    <Section
      id={id}
      className={twMerge(
        "flex flex-col items-center justify-center gap-32 bg-primary-100 py-64 lg:flex-row",
        className
      )}
    >
      <InfoBlock.Root className="flex flex-col gap-32">
        <InfoBlock.Header className="w-full gap-16 lg:w-1/2">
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

        {cardsLinks && (
          <InfoBlock.Content className="flex w-full flex-col gap-16">
            <Typograph tag="span" className="text-l-bold text-neutral-900">
              {cardsLinks.title}
            </Typograph>
            <div className="grid w-full grid-cols-1 gap-32 md:grid-cols-2 xl:grid-cols-3">
              {cardsLinks?.cards?.map((item, index) => {
                return <CardLink key={`section-item-${index}`} {...item} />;
              })}
            </div>
          </InfoBlock.Content>
        )}
      </InfoBlock.Root>
    </Section>
  );
}
