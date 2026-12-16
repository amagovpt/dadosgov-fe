"use client";

import { Toggle, ToggleGroup } from "@ama-pt/agora-design-system";
import { useTranslation } from "react-i18next";

export type DatasetBadgeFilterValue = "" | "hvd" | "inspire";

interface DatasetBadgeFilterProps {
  value: DatasetBadgeFilterValue;
  onChange: (value: DatasetBadgeFilterValue) => void;
}

const BADGE_OPTIONS: { value: Exclude<DatasetBadgeFilterValue, "">; label: string }[] = [
  { value: "hvd", label: "HVD" },
  { value: "inspire", label: "INSPIRE" },
];

/**
 * Two independent toggle buttons that filter the list by dataset badge.
 *
 * Only one badge can be active at a time (or none, the initial state): the API takes a
 * single `badge` value per request, so "has both badges" cannot be asked of it. Picking
 * the other button swaps the selection; picking the active one clears it.
 */
export function DatasetBadgeFilter({ value, onChange }: DatasetBadgeFilterProps) {
  const { t } = useTranslation("admin-datasets");

  return (
    <ToggleGroup
      multiple
      appearance="button"
      variant="primary"
      aria-label={t("list.filters.badgeGroupLabel")}
      value={value ? [value] : []}
      onChange={(selected) => {
        // `selected` can hold both buttons right after a click on the inactive one:
        // keep the one that was not already active.
        const next = selected.find((item) => item !== value) ?? "";
        onChange(next as DatasetBadgeFilterValue);
      }}
    >
      {BADGE_OPTIONS.map((option) => (
        <Toggle key={option.value} value={option.value}>
          {option.label}
        </Toggle>
      ))}
    </ToggleGroup>
  );
}

export default DatasetBadgeFilter;
