import { getDatasetLastUpdate } from "@/utils/datasetDates";
import { Pill } from "@ama-pt/agora-design-system";
import { ResourceStatusBadge } from "@/components/admin/ResourceStatusBadge";
import type { AdminListColumn } from "@/components/admin/lists/AdminListTable";
import TextLink from "@/components/Primitives/TextLink";
import { DatasetBadges } from "@/components/datasets/DatasetBadges";
import type { SortOrder } from "@/hooks/admin-lists/useClientTableState";
import type { DatasetListItem } from "@/service/types/dataset";
import {
  createDateSorter,
  createLocaleStringSorter,
  sortItems,
  getResourceStatusKey,
  type ResourceStatusKey,
} from "@/utils/admin-lists/listHelpers";
import { calculateQualityScore } from "@/utils/calculateQualityScore";
import { QUALITY_CRITERIA } from "@/utils/datasetQuality";
import { formatDatasetDate } from "./datasetsListConfig";

export type AdminDatasetSortField = "title" | "producer" | "last_modified" | "resources" | "quality";

export const adminDatasetSortFieldMap: Record<AdminDatasetSortField, string | null> = {
  title: "title",
  producer: null,
  last_modified: "last_update",
  resources: null,
  quality: null,
};

export function getDatasetProducer(dataset: DatasetListItem): string {
  return (
    dataset.organization?.name ||
    [dataset.owner?.first_name, dataset.owner?.last_name].filter(Boolean).join(" ")
  );
}

function getQualityScore(dataset: DatasetListItem): number {
  return calculateQualityScore(QUALITY_CRITERIA, dataset.quality);
}

export function sortAdminDatasets(
  datasets: DatasetListItem[],
  field: AdminDatasetSortField | null,
  order: SortOrder
): DatasetListItem[] {
  return sortItems(datasets, field, order, {
    title: createLocaleStringSorter((dataset) => dataset.title),
    producer: createLocaleStringSorter(getDatasetProducer),
    last_modified: createDateSorter((dataset) => getDatasetLastUpdate(dataset)),
    resources: (a, b) => (a.resources?.total ?? 0) - (b.resources?.total ?? 0),
    quality: (a, b) => getQualityScore(a) - getQualityScore(b),
  });
}

interface AdminDatasetColumnsOptions {
  editHref?: (dataset: DatasetListItem) => string;
  labels: Record<
    "title" | "status" | "producer" | "badges" | "lastModified" | "resources" | "quality",
    string
  >;
  statusLabels: Record<ResourceStatusKey, string>;
  /** The producer is the user/organization itself outside the system list. */
  showProducer?: boolean;
  /** Dedicated badges column (system and organization lists). Not sortable: the API cannot sort by it. */
  showBadges?: boolean;
}

export function createAdminDatasetColumns({
  editHref = (dataset) => `/admin/me/datasets/edit?id=${dataset.id}`,
  labels,
  statusLabels,
  showProducer = true,
  showBadges = false,
}: AdminDatasetColumnsOptions): AdminListColumn<DatasetListItem, AdminDatasetSortField>[] {
  const producerColumn: AdminListColumn<DatasetListItem, AdminDatasetSortField> = {
    id: "producer",
    header: labels.producer,
    sortField: "producer",
    sortType: "string",
    renderCell: (dataset) => getDatasetProducer(dataset) || "—",
    exportValue: getDatasetProducer,
  };

  const badgesColumn: AdminListColumn<DatasetListItem, AdminDatasetSortField> = {
    id: "badges",
    header: labels.badges,
    renderCell: (dataset) => <DatasetBadges badges={dataset.badges} />,
    exportValue: (dataset) => (dataset.badges ?? []).map((badge) => badge.kind).join(", "),
  };

  return [
    {
      id: "title",
      header: labels.title,
      sortField: "title",
      sortType: "string",
      renderCell: (dataset) => <TextLink href={editHref(dataset)}>{dataset.title}</TextLink>,
      exportValue: (dataset) => dataset.title,
      exportUrl: (dataset) => `/datasets/${dataset.slug}`,
    },
    {
      id: "status",
      header: labels.status,
      renderCell: (dataset) => (
        <ResourceStatusBadge item={dataset} labels={statusLabels} dotClassName="md:size-8" />
      ),
      exportValue: (dataset) => statusLabels[getResourceStatusKey(dataset)],
    },
    ...(showProducer ? [producerColumn] : []),
    ...(showBadges ? [badgesColumn] : []),
    {
      id: "last_modified",
      header: labels.lastModified,
      sortField: "last_modified",
      sortType: "date",
      renderCell: (dataset) => formatDatasetDate(getDatasetLastUpdate(dataset)),
      exportValue: (dataset) => formatDatasetDate(getDatasetLastUpdate(dataset)),
    },
    {
      id: "resources",
      header: labels.resources,
      sortField: "resources",
      sortType: "numeric",
      renderCell: (dataset) => dataset.resources?.total ?? 0,
      exportValue: (dataset) => dataset.resources?.total ?? 0,
    },
    {
      id: "quality",
      header: (
        <span className="inline-block max-w-[160px] font-semibold whitespace-normal">
          {labels.quality}
        </span>
      ),
      headerLabel: labels.quality,
      sortField: "quality",
      sortType: "numeric",
      exportValue: (dataset) => `${getQualityScore(dataset)} %`,
      renderCell: (dataset) => {
        const score = getQualityScore(dataset);
        return (
          <div className="flex justify-center">
            <Pill
              className="h-[24px] rounded-[999px] px-[8px] whitespace-nowrap"
              variant={score > 50 ? "success" : score > 45 ? "warning" : "danger"}
            >
              {score} %
            </Pill>
          </div>
        );
      },
    },
  ];
}
