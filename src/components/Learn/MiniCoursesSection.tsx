"use client";

import type { ReactNode } from "react";
import {
  CardAnchor,
  CardCategory,
  CardGeneralV2,
  CardTitle,
  FooterSectionContainer,
  HeaderSectionContainer,
  ImageSectionContainer,
} from "@ama-pt/agora-design-system";
import ButtonNavigate from "@/components/Primitives/ButtonNavigate";

export interface MiniCourseCardItem {
  id: string;
  title: string;
  imageSrc: string;
  publishedAtLabel: string;
  href: string;
  anchorLabel: string;
}

interface MiniCoursesSectionProps {
  title: ReactNode;
  description: ReactNode;
  courses: MiniCourseCardItem[];
  anchor?: { href: string; children: string };
}

export function MiniCoursesSection({
  title,
  description,
  courses,
  anchor,
}: MiniCoursesSectionProps) {
  return (
    <section className="flex items-center justify-center bg-primary-600 py-64">
      <div className="container flex flex-col items-center justify-center gap-32">
        <div className="flex w-full max-w-xl flex-col gap-16 self-start text-white">
          <h2 className="text-xl-bold">{title}</h2>
          <span>{description}</span>
        </div>
        {courses.length > 0 && (
          <>
            <div className="grid h-full w-full grid-cols-12 gap-64">
              {courses.map((course) => {
                console.log("course", course);

                return (
                  <div
                    className="col-span-12 h-full lg:col-span-4"
                    key={course.id}
                  >
                    <CardGeneralV2
                      variant="primary-100"
                      layout="image-indent"
                      imageAlignment="top"
                      isBlockedLink={false}
                    >
                      <ImageSectionContainer>
                        <img src={course.imageSrc} alt="" />
                      </ImageSectionContainer>
                      <HeaderSectionContainer>
                        <CardCategory>{course.publishedAtLabel}</CardCategory>
                        <CardTitle>{course.title}</CardTitle>
                      </HeaderSectionContainer>
                      <FooterSectionContainer>
                        <CardAnchor
                          href={course.href}
                          target="_blank"
                          hasIcon
                          appearance="link"
                          trailingIcon="agora-line-arrow-right-circle"
                          trailingIconHover="agora-solid-arrow-right-circle"
                          trailingIconActive="agora-solid-arrow-right-circle"
                        >
                          {course.anchorLabel}
                        </CardAnchor>
                      </FooterSectionContainer>
                    </CardGeneralV2>
                  </div>
                );
              })}
            </div>
            <div className="w-full">
              {anchor && (
                <ButtonNavigate
                  href={anchor.href}
                  variant="primary"
                  appearance="link"
                  className="!text-white hover:!decoration-white [&_.icon]:!fill-white [&_.icon]:hover:!fill-white"
                  trailingIcon="agora-line-arrow-right-circle"
                  trailingIconHover="agora-solid-arrow-right-circle"
                  hasIcon={true}
                >
                  {anchor.children}
                </ButtonNavigate>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
