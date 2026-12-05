import TrendBadge from "../Charts/core/TrendBadge";

/**
 * A change against the comparison period: "↗ 12.9%  vs Sep – Nov 2025".
 * `goodWhen` says which direction is good news ("none" for spending, whose
 * rise isn't good or bad on its own). `suffix` "pts" for rate changes.
 */
export default function ChangeNote({ change, against, goodWhen = "up", suffix = "%", label = "vs", className = "" }) {
  if (change === null || change === undefined || !against) {
    return <span className={`sss-fin-label ${className}`}>No earlier period to compare with</span>;
  }
  return (
    <span className={`d-inline-flex align-items-center flex-wrap gap-2 ${className}`}>
      <TrendBadge value={Number(change.toFixed(1))} goodWhen={goodWhen} suffix={suffix === "pts" ? " pts" : suffix} decimals={1} label={`${label} ${against}`} />
      <span className="sss-fin-label">
        {label} {against}
      </span>
    </span>
  );
}
