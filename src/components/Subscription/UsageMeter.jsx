import { motion, useReducedMotion } from "framer-motion";
import { USAGE_FILL } from "../../utils/subscription/planDisplay";

/**
 * Thin neutral usage bar; the fill darkens as the feature nears its limit.
 *
 *   <UsageMeter percent={92} status="critical" label="Students usage" />
 *
 * `trackClassName` sets the empty track's colour (bg-iron-100 follows dark mode).
 */
export default function UsageMeter({ percent = 0, status = "healthy", label, trackClassName = "bg-iron-200" }) {
  const reduceMotion = useReducedMotion();
  const value = Math.max(0, Math.min(100, percent ?? 0));
  const width = `${Math.max(status === "unlimited" ? 4 : 2, value)}%`;
  return (
    <div
      className={`flex-grow-1 ${trackClassName} rounded-pill overflow-hidden`}
      style={{ height: "0.375rem" }}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      aria-label={label}
    >
      <motion.span
        className={`d-block h-100 rounded-pill ${USAGE_FILL[status] ?? USAGE_FILL.healthy}`}
        initial={reduceMotion ? false : { width: 0 }}
        animate={{ width }}
        transition={{ duration: 0.6, ease: [0.2, 0, 0, 1] }}
      />
    </div>
  );
}

/** Meter with its percentage on the right. */
export function MeterRow({ percent, status, label }) {
  return (
    <div className="d-flex flex-row align-items-center gap-3" style={{ minWidth: 0 }}>
      <UsageMeter percent={percent} status={status} label={label} />
      <span className="font-size-xs fw-medium text-iron-700 text-end flex-shrink-0" style={{ width: "2.5rem" }}>
        {status === "unlimited" ? "—" : `${percent ?? 0}%`}
      </span>
    </div>
  );
}
