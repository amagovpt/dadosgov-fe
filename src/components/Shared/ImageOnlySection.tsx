import type { ImageOnlySection as ImageOnlySectionType } from "@/service/types/datastories/datastory";
import { twMerge } from "tailwind-merge";

export type ImageOnlySectionProps = Pick<ImageOnlySectionType, "image">;

export default function ImageOnlySection({ image }: ImageOnlySectionProps) {
  const url = image?.[0];

  console.log("image", image);
  console.log("url", url);

  if (!url) return null;

  return (
    <section className={twMerge("h-[436px] w-full")}>
      <img src={String(url)} alt="---" className="h-full w-full object-cover" />
    </section>
  );
}
