"use client";
import { Anchor } from "@ama-pt/agora-design-system";
import Image from "next/image";
import { ReactNode } from "react";
import { twMerge } from "tailwind-merge";

export interface SimpleCardImageProps {
  img?: {
    src: string;
    alt?: string;
  };
  title: string;
  description?: string | ReactNode;
  link?: {
    href: string;
    text: string;
  };
  className?: string;
}

export default function SimpleCardImage(args: SimpleCardImageProps) {
  return (
    <div
      className={twMerge("flex h-full w-full flex-col gap-16 bg-primary-100 p-32", args.className)}
    >
      {args.img && (
        <Image src={args.img.src} alt={args.img.alt || ""} width={126} height={33} unoptimized />
      )}
      <span className="text-l-bold">{args.title}</span>
      <span className="w-fit rounded-32 bg-primary-600 px-16 py-8 text-m-regular text-white">
        {args.description}
      </span>
      {args.link && (
        <div>
          <Anchor
            href={args.link.href}
            variant="primary"
            appearance="link"
            trailingIcon="agora-line-external-link"
            trailingIconHover="agora-line-external-link"
            hasIcon={true}
          >
            {args.link.text}
          </Anchor>
        </div>
      )}
    </div>
  );
}
