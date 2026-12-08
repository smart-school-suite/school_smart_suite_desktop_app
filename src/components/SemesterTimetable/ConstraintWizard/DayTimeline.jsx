import { motion, MotionConfig } from "framer-motion";
import { fromMinutes } from "../../../utils/semesterTimetable/timeUtils";

/**
 * One school day as generation will lay it out: small cards in time order,
 * one per period and break. `highlight(period)` marks the periods a
 * constraint affects, named `highlightLabel` ("Free"); every other period is
 * `baseLabel` ("Class"). `highlight` may return a string to name the period
 * itself (a teacher's name). `muted(period)` can return a label for periods
 * that hold no class either (a requested free period).
 *
 *   <DayTimeline layout={layoutDay(...)} highlight highlightLabel baseLabel label />
 */
export default function DayTimeline({ layout, highlight, highlightLabel, baseLabel, label, muted = () => null }) {
  const items = [
    ...layout.periods.map((item) => {
      const on = highlight(item);
      return { ...item, kind: "period", on: Boolean(on), onLabel: typeof on === "string" ? on : null, mutedLabel: on ? null : muted(item) };
    }),
    ...layout.breaks.map((item) => ({ ...item, kind: "break" })),
  ].sort((a, b) => a.start - b.start);
  if (!items.length) return null;

  return (
    <MotionConfig reducedMotion="user">
      <ul className="cw-tl" aria-label={label}>
        {items.map((item, index) => {
          const range = `${fromMinutes(item.start)} – ${fromMinutes(item.end)}`;
          const name =
            item.kind === "break" ? item.name : item.on ? (item.onLabel ?? highlightLabel) : (item.mutedLabel ?? baseLabel);
          return (
            <motion.li
              key={`${item.kind}${item.start}`}
              className={`cw-tl__cell ${item.kind === "break" ? "cw-tl__cell--break" : ""} ${item.on ? "is-on" : ""} ${item.mutedLabel ? "is-muted" : ""}`}
              aria-label={`${range}: ${name}`}
              initial={item.on ? { opacity: 0, scale: 0.94 } : false}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2, ease: "easeOut", delay: item.on ? Math.min(0.03 * index, 0.3) : 0 }}
            >
              <span className="cw-tl__label">{name}</span>
              <span className="cw-tl__range">{range}</span>
            </motion.li>
          );
        })}
      </ul>
    </MotionConfig>
  );
}
