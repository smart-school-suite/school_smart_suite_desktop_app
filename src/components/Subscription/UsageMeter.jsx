import { motion, useReducedMotion } from "framer-motion";

/**
 * Thin neutral usage bar; the fill darkens as the feature nears its limit.
 *
 *   <UsageMeter percent={92} status="critical" label="Students usage" />
 */
export default function UsageMeter({ percent = 0, status = "healthy", label }) {
  const reduceMotion = useReducedMotion();
  const value = Math.max(0, Math.min(100, percent ?? 0));
  const width = `${Math.max(status === "unlimited" ? 4 : 2, value)}%`;
  return (
    <div className="bl-meter" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-label={label}>
      <motion.span
        className={`bl-meter__fill bl-meter__fill--${status}`}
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
    <div className="bl-meter-row">
      <UsageMeter percent={percent} status={status} label={label} />
      <span className="bl-meter-row__pct">{status === "unlimited" ? "—" : `${percent ?? 0}%`}</span>
    </div>
  );
}
