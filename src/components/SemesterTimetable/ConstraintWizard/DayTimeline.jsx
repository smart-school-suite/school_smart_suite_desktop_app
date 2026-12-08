import { motion, MotionConfig } from "framer-motion";
import { formatTime, fromMinutes } from "../../../utils/semesterTimetable/timeUtils";

/**
 * One school day as generation will lay it out, top to bottom: every period
 * and break placed at its real time, so gaps and breaks read as they will on
 * the timetable. `highlight(period)` marks the periods a constraint affects,
 * named `highlightLabel` ("Free"); every other period is `baseLabel` ("Class").
 *
 *   <DayTimeline layout={layoutDay(...)} highlight highlightLabel baseLabel label />
 */
const PX_PER_MINUTE = 1.1;

export default function DayTimeline({ layout, highlight, highlightLabel, baseLabel, label }) {
  const spans = [...layout.periods, ...layout.breaks];
  if (!spans.length) return null;
  const top = Math.min(...spans.map((item) => item.start));
  const bottom = Math.max(...spans.map((item) => item.end));

  return (
    <MotionConfig reducedMotion="user">
      <div className="cw-day" style={{ height: (bottom - top) * PX_PER_MINUTE }} role="list" aria-label={label}>
        {layout.breaks.map((item) => (
          <Block key={`b${item.start}`} item={item} top={top} className="cw-day__cell cw-day__cell--break">
            {(item.end - item.start) * PX_PER_MINUTE >= 14 && <span>{item.name}</span>}
          </Block>
        ))}
        {layout.periods.map((period, index) => {
          const on = highlight(period);
          const range = `${formatTime(fromMinutes(period.start))} – ${formatTime(fromMinutes(period.end))}`;
          return (
            <Block
              key={`p${period.start}`}
              item={period}
              top={top}
              className={`cw-day__cell ${on ? "is-on" : ""}`}
              label={`${range}: ${on ? highlightLabel : baseLabel}`}
              pop={on}
              delay={on ? Math.min(0.03 * index, 0.3) : 0}
            >
              <span className={`cw-day__label ${on ? "" : "cw-day__label--base"}`}>{on ? highlightLabel : baseLabel}</span>
              <span className="cw-day__range">{range}</span>
            </Block>
          );
        })}
      </div>
    </MotionConfig>
  );
}

function Block({ item, top, className, label, pop = false, delay = 0, children }) {
  return (
    <motion.div
      role="listitem"
      aria-label={label}
      className={className}
      style={{ top: (item.start - top) * PX_PER_MINUTE, height: (item.end - item.start) * PX_PER_MINUTE - 3 }}
      initial={pop ? { opacity: 0, scale: 0.97 } : false}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2, ease: "easeOut", delay }}
    >
      {children}
    </motion.div>
  );
}
