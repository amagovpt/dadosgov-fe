"use client";

import { twMerge } from "tailwind-merge";
import { InfoBlock } from "../../InfoBlock";
import Section from "../../Section";
import { Item as ItemI, ItemsSection } from "@/service/types/datastories/datastory";
import { formatHtmlParagraphs } from "@/utils/formatHtmlParagraphs";
import Icon from "@/components/Primitives/Icon";
import { Typograph } from "../../Generics/Typograph";

function Item({ children, icon }: ItemI) {
  return (
    <div className="flex flex-row gap-8 rounded-8 bg-neutral-50 px-16 py-8">
      <Icon name={icon} />
      <Typograph tag="span" className="text-m-regular text-neutral-900">
        {children}
      </Typograph>
    </div>
  );
}

export type ItemsI = Omit<ItemsSection, "schemaName"> & { className?: string };

export default function Items({ id, title, description, itemsTitle, items, className }: ItemsI) {
  return (
    <Section
      id={id}
      className={twMerge(
        "flex flex-col items-center justify-center gap-32 bg-primary-100 py-64",
        className
      )}
    >
      <InfoBlock.Root className="gap-32">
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

        <InfoBlock.Content className="w-full flex flex-col gap-16">
          <InfoBlock.Title
            titleLevel="h3"
            title={itemsTitle}
            className="text-m-bold text-neutral-900"
          />
          {items && (
            <div className="flex flex-wrap gap-16">
              {items.map((item, index) => {
                return <Item key={`section-item-${index}`} {...item} />;
              })}
            </div>
          )}
        </InfoBlock.Content>
      </InfoBlock.Root>
    </Section>
  );
}
