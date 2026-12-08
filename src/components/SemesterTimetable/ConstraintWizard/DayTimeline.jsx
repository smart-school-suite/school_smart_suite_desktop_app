import { motion, MotionConfig } from "framer-motion";
import { fromMinutes } from "../../../utils/semesterTimetable/timeUtils";

/**
 * One school day as generation will lay it out: small cards in time order,
 * one per period and break. `highlight(period)` marks the periods a
 * constraint affects, named `highlightLabel` ("Free"); every other period is
 * `baseLabel` ("Class").
 *
 *   <DayTimeline layout={layoutDay(...)} highlight highlightLabel baseLabel label />
 */
export default function DayTimeline({ layout, highlight, highlightLabel, baseLabel, label }) {
  const items = [
    ...layout.periods.map((item) => ({ ...item, kind: "period", on: highlight(item) })),
    ...layout.breaks.map((item) => ({ ...item, kind: "break" })),
  ].sort((a, b) => a.start - b.start);
  if (!items.length) return null;

  return (
    <MotionConfig reducedMotion="user">
      <ul className="cw-tl" aria-label={label}>
        {items.map((item, index) => {
          const range = `${fromMinutes(item.start)} – ${fromMinutes(item.end)}`;
          const name = item.kind === "break" ? item.name : item.on ? highlightLabel : baseLabel;
          return (
            <motion.li
              key={`${item.kind}${item.start}`}
              className={`cw-tl__cell ${item.kind === "break" ? "cw-tl__cell--break" : ""} ${item.on ? "is-on" : ""}`}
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
