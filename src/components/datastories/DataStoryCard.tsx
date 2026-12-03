"use client";

import type { JSX, MouseEvent } from "react";
import { useRouter } from "next/navigation";
import {
  CardAnchor,
  CardDescription,
  CardGeneralV2,
  CardPills,
  CardSubtitle,
  CardTitle,
  BodySectionContainer,
  FooterSectionContainer,
  HeaderSectionContainer,
  ImageSectionContainer,
  Pill,
} from "@ama-pt/agora-design-system";
import { twJoin } from "tailwind-merge";
import { useTranslation } from "react-i18next";
import { DataStoryMetadata } from "@/service/types/datastories/datastories";
import { MetricItem } from "@/components/Shared/MetricItem";
import { useLocalizedHref } from "@/hooks/useLocalizedHref";
import { formatPortalDate } from "@/utils/formatDate";
import { getAssets } from "@/utils/getAssets";

interface DataStoryCardProps {
  story: DataStoryMetadata;
  orientation: "vertical" | "horizontal";
  views?: number;
}

export function DataStoryCard({ story, orientation, views }: DataStoryCardProps) {
  const { t, i18n } = useTranslation(["datastories", "common"]);
  const router = useRouter();
  const localizeHref = useLocalizedHref();
  const dateLocale = i18n.language === "en" ? "en" : "pt";
  const href = localizeHref(`/datastories/${story.slug}`);
  const isHorizontal = orientation === "horizontal";

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    router.push(href);
  };

  const publishedAt = story.createdAt
    ? formatPortalDate(story.createdAt, "dd.MM.yyyy", dateLocale)
    : "";

  const headerChildren: JSX.Element[] = [];
  if (story.organizationName) {
    headerChildren.push(
      <CardPills key="pill">
        <Pill variant="primary" appearance="solid" size="large" className="px-16">
          {story.organizationName}
        </Pill>
      </CardPills>
    );
  }
  if (publishedAt) {
    headerChildren.push(
      <CardSubtitle key="date" className="font-normal">
        {t("common:publishedAt", { date: publishedAt })}
      </CardSubtitle>
    );
  }
  headerChildren.push(
    <CardTitle key="title" className="line-clamp-2">
      {story.title}
    </CardTitle>
  );

  const imageClassName = twJoin(
    "overflow-hidden [&_img]:h-full [&_img]:w-full [&_img]:object-cover",
    isHorizontal
      ?
        "h-[208px] md:h-auto md:[&_img]:absolute md:[&_img]:inset-0"
      : "h-[208px] shrink-0"
  );

  const sections: JSX.Element[] = [
    <ImageSectionContainer
      key="image"
      className={imageClassName}
      src={story.image?.[0] ? getAssets(story.image[0].id) : "/card-full-image.png"}
      alt={story.title}
    />,
    <HeaderSectionContainer key="header">{headerChildren}</HeaderSectionContainer>,
  ];
  if (views !== undefined) {
    sections.push(
      <BodySectionContainer key="body">
        <CardDescription>
          <MetricItem
            icon="agora-solid-eye"
            tone="muted"
            size="s"
            value={views}
            label={t("common:card.views")}
            suffix={t("viewsSuffix", { count: views })}
          />
        </CardDescription>
      </BodySectionContainer>
    );
  }
  sections.push(
    <FooterSectionContainer key="footer">
      <CardAnchor
        href={href}
        onClick={handleClick}
        appearance="link"
        hasIcon
        trailingIcon="agora-line-arrow-right-circle"
        trailingIconHover="agora-solid-arrow-right-circle"
      >
        {t("seeDetails")}
      </CardAnchor>
    </FooterSectionContainer>
  );

  return (
    <CardGeneralV2
      layout={isHorizontal ? "image" : "image-indent"}
      imageAlignment={isHorizontal ? "left" : "top"}
      variant="primary-100"
      isBlockedLink
      className={twJoin(
        "h-full [&_.agora-card-general-content]:gap-8",
        isHorizontal ? "md:h-[296px] [&_.agora-card-general-footer-section]:mt-0" : "ml-32"
      )}
    >
      {sections}
    </CardGeneralV2>
  );
}
