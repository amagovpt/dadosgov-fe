import { DatastorySections as DatastorySectionsType } from "@/service/types/datastories/datastory";
import BigNumbers from "./Sections/BigNumbers";
import Iframe from "./Sections/Iframe";
import Sources from "./Sections/Sources";
import OtherResources from "./Sections/OtherResources";
import { RelatedDatastories } from "./Sections/RelatedDatastories";
import Timeline from "./Sections/Timeline";
import PublicAdminStructure from "./Sections/PublicAdminStructure";
import Summary from "./Sections/Summary";
import Items from "./Sections/Items";
import Releases from "./Sections/Releases";
import ImageOnlySection from "../ImageOnlySection";
import CardsNumbers from "./Sections/CardsNumbers";
import ImageAside from "./Sections/ImageAside";
import CardsLinks from "./Sections/CardsLinks";

type SectionBg = "white" | "primary";

export type DatastorySectionsI = DatastorySectionsType;

export default function DatastorySections({ isFirstSectionWhite, sections }: DatastorySectionsI) {
  const getBg = (startWith: SectionBg) => {
    return startWith === "white" ? "bg-white" : "bg-primary-100";
  };

  // "section-image" sections do not take part in the background alternation,
  // so they are not counted when computing a section's position.
  const getSectionClassname = (index: number) => {
    let sectionClassname = "";
    const startWith: SectionBg = isFirstSectionWhite === true ? "white" : "primary";
    if (startWith) {
      const imageSectionsBefore =
        sections?.slice(0, index).filter((s) => s.schemaName === "section-image").length ?? 0;
      const isEven = (index - imageSectionsBefore) % 2 === 0;
      sectionClassname = getBg(isEven ? startWith : startWith === "white" ? "primary" : "white");
    }
    return sectionClassname;
  };

  return sections?.map((section, index) => {
    if (section?.active === false) return null;

    switch (section.schemaName) {
      case "section-datastory-timeline":
        return (
          <Timeline key={`section-${index}`} {...section} className={getSectionClassname(index)} />
        );
      case "section-datastory-public-admin-structure":
        return (
          <PublicAdminStructure
            key={`section-${index}`}
            {...section}
            className={getSectionClassname(index)}
          />
        );
      case "section-datastory-bignumbers":
        return <BigNumbers key={`section-${index}`} {...section} />;
      case "section-datastory-iframe":
        return (
          <Iframe
            key={`section-${index}`}
            {...section}
            className={
              section.iframe[0]?.classNameIframeBackground ? "" : getSectionClassname(index)
            }
          />
        );
      case "section-datastory-bignumbers-iframe":
        return (
          <Iframe key={`section-${index}`} {...section} className={"-mb-104 bg-primary-700"} />
        );
      case "section-datastory-items":
        return <Items key={`section-${index}`} {...section} className="bg-white" />;
      case "section-datastory-related-datastory":
        return <RelatedDatastories key={`section-${index}`} {...section} />;
      case "section-datastory-datasets":
        return <Sources key={`section-${index}`} {...section} />;
      case "section-datastory-other-resources":
        return <OtherResources key={`section-${index}`} {...section} />;
      case "section-datastory-summary":
        return <Summary key={`section-${index}`} {...section} />;
      case "section-datastory-releases":
        return (
          <Releases key={`section-${index}`} {...section} className={getSectionClassname(index)} />
        );
      case "section-image":
        return <ImageOnlySection key={`section-${index}`} {...section} />;
      case "section-datastory-cards-numbers":
        return (
          <CardsNumbers
            key={`section-${index}`}
            {...section}
            className={getSectionClassname(index)}
          />
        );
      case "section-datastory-image":
        return (
          <ImageAside
            key={`section-${index}`}
            {...section}
            className={getSectionClassname(index)}
          />
        );
      case "section-datastory-cards-link":
        return (
          <CardsLinks
            key={`section-${index}`}
            {...section}
            className={getSectionClassname(index)}
          />
        );
      default:
        return null;
    }
  });
}
