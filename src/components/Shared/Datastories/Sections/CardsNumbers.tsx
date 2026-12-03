"use client";

import { twMerge } from "tailwind-merge";
import { InfoBlock } from "../../InfoBlock";
import Section from "../../Section";
import { Bignumbers, CardsNumbersSection } from "@/service/types/datastories/datastory";
import { formatHtmlParagraphs } from "@/utils/formatHtmlParagraphs";
import { Typograph } from "../../Generics/Typograph";
import IconComponent from "@/components/Primitives/IconComponent";

function CardNumber({ icon, number, numberLabel, title, subtitle }: Bignumbers) {
  return (
    <div className="flex w-full flex-col gap-16 rounded-8 bg-neutral-50 p-32">
      <div className="h-fit w-fit rounded-8 bg-primary-600 p-16">
        <IconComponent name={icon} className="h-24 w-24 fill-white!" color="white" />
      </div>
      <div className="flex flex-col">
        <p>
          <Typograph tag="span" className="text-3xl-bold text-neutral-900">
            {number}
          </Typograph>{" "}
          <Typograph tag="span" className="text-xl-light text-neutral-900">
            {numberLabel}
          </Typograph>
        </p>
        <Typograph tag="div" className="text-m-regular text-neutral-900">
          {formatHtmlParagraphs(title) as string[]}
        </Typograph>
        <Typograph tag="p" className="text-s-regular text-neutral-600">
          {subtitle}
        </Typograph>
      </div>
    </div>
  );
}

export type CardsNumbersI = Omit<CardsNumbersSection, "schemaName"> & { className?: string };

export default function CardsNumbers({ id, title, description, cards, className }: CardsNumbersI) {
  return (
    <Section
      id={id}
      className={twMerge(
        "flex flex-col items-center justify-center gap-32 bg-primary-100 py-64 lg:flex-row",
        className
      )}
    >
      <InfoBlock.Root className="flex flex-col gap-32">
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

        <InfoBlock.Content className="grid w-full grid-cols-1 gap-32 md:grid-cols-2 xl:grid-cols-3">
          {cards.map((item, index) => {
            return <CardNumber key={`section-item-${index}`} {...item} />;
          })}
        </InfoBlock.Content>
      </InfoBlock.Root>
    </Section>
  );
}
