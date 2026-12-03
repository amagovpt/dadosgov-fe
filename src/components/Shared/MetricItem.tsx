"use client";

import { Icon } from "@ama-pt/agora-design-system";
import { twJoin } from "tailwind-merge";
import { formatMetricValue } from "@/utils/formatNumber";

const TONE_CLASSES = {
  dark: { icon: "fill-[var(--color-neutral-900)]", text: "text-neutral-900" },
  muted: { icon: "fill-neutral-700", text: "text-neutral-700" },
  light: { icon: "fill-white", text: "text-white" },
} as const;

export type MetricItemProps = {
  /** Agora icon name, e.g. `agora-line-eye`. */
  icon: string;
  value?: number;
  /** What the number counts; shown on hover and read by screen readers. */
  label: string;
  /** `light` for dark backgrounds (white icon and text). */
  tone?: keyof typeof TONE_CLASSES;
  size?: "m" | "s";
  suffix?: string;
};

/**
 * One metric as an icon followed by its number, the row the reuse detail page shows.
 *
 * Spans only, so it can sit inside `CardDescription` and other components that render a `<p>`.
 */
export function MetricItem({
  icon,
  value,
  label,
  tone = "dark",
  size = "m",
  suffix,
}: MetricItemProps) {
  const classes = TONE_CLASSES[tone];
  const small = size === "s";
  return (
    <span className="flex items-center gap-8" title={label}>
      <Icon
        name={icon}
        {...(small ? { dimensions: "xs" as const } : {})}
        className={twJoin(!small && "h-20 w-20", classes.icon)}
        aria-hidden="true"
      />
      <span className={twJoin(classes.text, small && "text-s-regular")}>
        {suffix
          ? `${formatMetricValue(value, 0)} ${suffix}`
          : formatMetricValue(value, 0)}
        {suffix ? null : <span className="sr-only"> {label}</span>}
      </span>
    </span>
  );
}
