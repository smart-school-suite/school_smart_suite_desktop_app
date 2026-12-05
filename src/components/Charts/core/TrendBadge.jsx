import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

/**
 * Small pill showing a change, e.g. "↗ 25%".
 *
 *   <TrendBadge value={25} />                 // up is good → green
 *   <TrendBadge value={4.2} goodWhen="down" /> // e.g. dropout rate going up → red
 *
 * `value` is the change (its sign gives the direction). `goodWhen` says which
 * direction is good news, which picks the colour; "none" keeps it neutral.
 */
export default function TrendBadge({ value, suffix = "%", goodWhen = "up", label, decimals, className = "" }) {
  if (value === undefined || value === null || Number.isNaN(Number(value))) return null;
  const n = Number(value);
  const direction = n > 0 ? "up" : n < 0 ? "down" : "flat";
  const tone =
    direction === "flat" || goodWhen === "none" ? "neutral" : direction === goodWhen ? "good" : "bad";
  const Icon = direction === "up" ? ArrowUpRight : direction === "down" ? ArrowDownRight : Minus;
  const digits = decimals ?? (Number.isInteger(n) ? 0 : 1);
  const text = `${Math.abs(n).toFixed(digits)}${suffix}`;
  const spoken = `${direction === "up" ? "Up" : direction === "down" ? "Down" : "No change,"} ${text}`;

  return (
    <span className={`sss-trend-badge sss-trend-badge--${tone} ${className}`} title={label} aria-label={label ? `${spoken}, ${label}` : spoken}>
      <Icon size={12} strokeWidth={2.5} aria-hidden="true" />
      <span aria-hidden="true">{text}</span>
    </span>
  );
}
