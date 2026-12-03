import { Card as CardCommon } from "../shared/common";
import { BreadcrumbItem } from "../shared";
import type { Badge, UserRef } from "../identity";

type Anchor = {
  children: string;
  href: string;
  icon: string;
};

type DateReference = {
  title: string;
  date: string;
};

type Card = {
  icon: string;
  title: string;
  subtitle: string;
  description: string;
};

export type Bignumbers = {
  icon: string;
  number: string;
  numberLabel: string;
  subtitle: string;
  title: string;
};

// ----------------------------------------------------------------------------------------------
// ----------------------------------------------------------------------------------------------
// ----------------------------------------------------------------------------------------------

// Built from the sections by buildDatastoryIndex; sections carry no icon of their own.
export type IndexAnchor = {
  children: string;
  href: string;
  icon?: string;
};

type Index = {
  title: string;
  anchors: IndexAnchor[];
};

export type DatastoryHeroModal = {
  button: string;
  title: string;
  subtitle: string;
  description: string;
};

export type DatastoryHero = {
  pretitle?: string;
  title: string;
  description?: string;
  index: Index;
  breadcrumbs: BreadcrumbItem[];
  modal?: DatastoryHeroModal;
  descriptionBottom?: string;
};

// ----------------------------------------------------------------------------------------------

export type BigNumbersSection = {
  schemaName: "section-datastory-bignumbers";
  id: string;
  active?: boolean;
  title: string;
  bignumbers: Bignumbers[];
  dataReference: DateReference;
};

// ----------------------------------------------------------------------------------------------

export type BigNumbersIframeSection = {
  schemaName: "section-datastory-bignumbers-iframe";
  id: string;
  active?: boolean;
  title: string;
  iframe: Iframe[];
};

// ----------------------------------------------------------------------------------------------

type TimelineEvent = {
  label: string;
  icon: string;
  title: string;
  description: string;
};

type Timeline = {
  title: string;
  description: string;
  events: TimelineEvent[];
};

export type TimelineSection = {
  schemaName: "section-datastory-timeline";
  id: string;
  active?: boolean;
  title: string;
  description: string;
  cards: Card[];
  cardsLinkIcon: string;
  anchor: Anchor;
  timeline: Timeline;
};

// ----------------------------------------------------------------------------------------------

type PublicAdminStructure = {
  centralAdmin: Card;
  regionalAdmin: Card;
  localAdmin: Card;
  socialFunds: Card;
  publicAdmin: Card;
};

export type PublicAdminStructureSection = {
  schemaName: "section-datastory-public-admin-structure";
  id: string;
  active?: boolean;
  title: string;
  parts: PublicAdminStructure;
};

// ----------------------------------------------------------------------------------------------

export type Item = {
  children: string;
  icon: string;
};

export type ItemsSection = {
  schemaName: "section-datastory-items";
  id: string;
  active?: boolean;
  title?: string;
  description?: string;
  itemsTitle?: string;
  items?: Item[];
};

// ----------------------------------------------------------------------------------------------

type Iframe = {
  source: string;
  classNames: string;
  classNameIframeBackground: string;
};

export type IframeSection = {
  schemaName: "section-datastory-iframe";
  id: string;
  active?: boolean;
  title?: string;
  description?: string;
  links?: Anchor[];
  iframe: Iframe[];
  button?: Anchor;
};

// ----------------------------------------------------------------------------------------------

type RelatedDatastory = {
  createdAt: string;
  title: string;
  description: string;
  slug: string;
};

export type RelatedSection = {
  schemaName: "section-datastory-related-datastory";
  id: string;
  active?: boolean;
  title: string;
  description: string;
  datastories: RelatedDatastory[];
};

// ----------------------------------------------------------------------------------------------

// Squidex fills only the base fields; datasets read from the API also carry what the /datasets
// card shows (metrics, quality, badges and the owner of datasets without an organization)
export type SourceDataset = {
  image?: string[];
  slug: string;
  organizationName: string;
  title: string;
  description: string;
  createdAt: string;
  metrics?: {
    views?: number;
    resources_downloads?: number;
    reuses?: number;
    followers?: number;
  };
  quality?: { score: number };
  badges?: Badge[];
  owner?: Pick<UserRef, "slug" | "first_name" | "last_name" | "avatar_thumbnail"> | null;
};

export type SourceSection = {
  schemaName: "section-datastory-datasets";
  id: string;
  active?: boolean;
  title: string;
  datasets: SourceDataset[];
};

// ----------------------------------------------------------------------------------------------

type Resource = {
  icon: string;
  title: string;
  subtitle: string;
  anchor: Anchor;
};

export type OtherSection = {
  schemaName: "section-datastory-other-resources";
  id: string;
  active?: boolean;
  title: string;
  resources: Resource[];
};

// ----------------------------------------------------------------------------------------------

export type SummarySection = {
  schemaName: "section-datastory-summary";
  id: string;
  active?: boolean;
  title: string;
  description: string;
  anchors: Anchor[];
};

// ----------------------------------------------------------------------------------------------
// ----------------------------------------------------------------------------------------------

export type ReleaseItem = {
  date: string;
  description: string;
};

type Releases = {
  title: string;
  items: ReleaseItem[];
};

export type ReleasesSection = {
  schemaName: "section-datastory-releases";
  id: string;
  active?: boolean;
  title: string;
  description: string;
  releases: Releases;
};

// ----------------------------------------------------------------------------------------------

export type ImageOnlySection = {
  schemaName: "section-image";
  active?: boolean;
  image: string[];
};

// ----------------------------------------------------------------------------------------------

export type CardsNumbersSection = {
  schemaName: "section-datastory-cards-numbers";
  id: string;
  active?: boolean;
  title: string;
  description: string;
  cards: Bignumbers[];
};

// ----------------------------------------------------------------------------------------------

export type ImageAsideSection = {
  schemaName: "section-datastory-image";
  id: string;
  active?: boolean;
  title: string;
  description: string;
  image: string[];
};

// ----------------------------------------------------------------------------------------------

type Links = {
  title: string;
  cards: CardCommon[];
};

export type CardsLinkSection = {
  schemaName: "section-datastory-cards-link";
  id: string;
  active?: boolean;
  title: string;
  description: string;
  cardsLinks: Links;
};

// ----------------------------------------------------------------------------------------------
// ----------------------------------------------------------------------------------------------
// ----------------------------------------------------------------------------------------------

export type DatastorySection =
  | BigNumbersSection
  | BigNumbersIframeSection
  | TimelineSection
  | PublicAdminStructureSection
  | IframeSection
  | ItemsSection
  | RelatedSection
  | SourceSection
  | OtherSection
  | SummarySection
  | ReleasesSection
  | ImageOnlySection
  | CardsNumbersSection
  | ImageAsideSection
  | CardsLinkSection;

export type DatastorySections = {
  isFirstSectionWhite: boolean;
  sections: DatastorySection[];
};

// ----------------------------------------------------------------------------------------------

export type Datastory = {
  hero: DatastoryHero;
  sections: DatastorySections;
};

// ----------------------------------------------------------------------------------------------
