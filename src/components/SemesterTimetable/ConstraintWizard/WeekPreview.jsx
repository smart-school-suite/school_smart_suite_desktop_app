import { motion, MotionConfig } from "framer-motion";
import { dayShortLabel, dayLabel, formatTime, fromMinutes } from "../../../utils/semesterTimetable/timeUtils";

/**
 * The whole week as generation will lay it out: one column per day, each
 * period and break placed at its real time, so columns with different hours
 * or period lengths still line up. `highlight(day, period)` marks the periods
 * a constraint affects; `highlightLabel` names them ("Free") and
 * `baseLabel` names every other period ("Class").
 *
 *   <WeekPreview days layouts={{ monday: layoutDay(...) }} highlight highlightLabel baseLabel />
 */
const PX_PER_MINUTE = 1.1;

export default function WeekPreview({ days, layouts, highlight, highlightLabel, baseLabel }) {
  const laidOut = days.filter((day) => layouts[day]);
  if (!laidOut.length) return null;

  const spans = laidOut.flatMap((day) => [...layouts[day].periods, ...layouts[day].breaks]);
  const top = Math.min(...spans.map((item) => item.start));
  const bottom = Math.max(...spans.map((item) => item.end));
  const height = (bottom - top) * PX_PER_MINUTE;
  // Few columns have room for the full day name.
  const headerOf = laidOut.length <= 3 ? dayLabel : dayShortLabel;

  return (
    <MotionConfig reducedMotion="user">
      <div className="cw-week" style={{ gridTemplateColumns: `repeat(${laidOut.length}, minmax(0, 1fr))` }}>
        {laidOut.map((day) => {
          const count = layouts[day].periods.filter((period) => highlight(day, period)).length;
          return (
            <span key={day} className="cw-week__day" title={dayLabel(day)}>
              {headerOf(day)}
              {count > 0 && <span className="cw-week__count">{count}</span>}
            </span>
          );
        })}

        {laidOut.map((day, column) => (
          <div key={day} className="cw-week__col" style={{ height }} role="list" aria-label={dayLabel(day)}>
            {layouts[day].breaks.map((item) => (
              <Block key={`b${item.start}`} item={item} top={top} className="cw-week__cell cw-week__cell--break">
                {(item.end - item.start) * PX_PER_MINUTE >= 14 && <span>{item.name}</span>}
              </Block>
            ))}
            {layouts[day].periods.map((period, index) => {
              const on = highlight(day, period);
              const range = `${formatTime(fromMinutes(period.start))} – ${formatTime(fromMinutes(period.end))}`;
              return (
                <Block
                  key={`p${period.start}`}
                  item={period}
                  top={top}
                  className={`cw-week__cell ${on ? "is-on" : ""}`}
                  label={`${dayLabel(day)}, ${range}: ${on ? highlightLabel : baseLabel ?? "period"}`}
                  delay={on ? Math.min(0.02 * (column + index), 0.3) : 0}
                  pop={on}
                >
                  {on ? (
                    <span className="cw-week__label">{highlightLabel}</span>
                  ) : (
                    baseLabel && <span className="cw-week__label cw-week__label--base">{baseLabel}</span>
                  )}
                  <span className="cw-week__range">{range}</span>
                </Block>
              );
            })}
          </div>
        ))}
      </div>
    </MotionConfig>
  );
}

function Block({ item, top, className, label, pop = false, delay = 0, children }) {
  const style = {
    top: (item.start - top) * PX_PER_MINUTE,
    height: (item.end - item.start) * PX_PER_MINUTE - 3,
  };
  return (
    <motion.div
      role="listitem"
      aria-label={label}
      className={className}
      style={style}
      initial={pop ? { opacity: 0, scale: 0.94 } : false}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2, ease: "easeOut", delay }}
    >
      {children}
    </motion.div>
  );
}
