import { AnimatePresence, motion, MotionConfig, useAnimationControls } from "framer-motion";
import { useEffect, useState } from "react";
import T, { tr } from "../../../../../i18n/T";

/**
 * A small week the user can click to see what a requested free period does:
 * the lesson at that time is removed and the class has one lesson less that
 * week. Breaks are already free, and a joint course cannot be freed (that
 * request would be skipped and reported), so those explain themselves when
 * clicked. Every animation stays well under 0.4s.
 */

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

const ROWS = [
  { id: "p1", start: "08:00", end: "09:00" },
  { id: "p2", start: "09:00", end: "10:00" },
  { id: "brk", start: "10:00", end: "10:15", isBreak: true },
  { id: "p3", start: "10:15", end: "11:15" },
  { id: "p4", start: "11:15", end: "12:15" },
];

const rangeOf = (row) => `${row.start} – ${row.end}`;

// day -> row -> lesson
const LESSONS = {
  Mon: { p1: "Maths", p2: "English", p3: "Physics", p4: "History" },
  Tue: { p1: "Biology", p2: "Maths", p3: "French", p4: "ICT" },
  Wed: { p1: "Chemistry", p2: { get name() { return tr("Statistics"); }, joint: true }, p3: "Maths", p4: "English" },
  Thu: { p1: "Physics", p2: "History", p3: "Biology", p4: "Maths" },
  Fri: { p1: "ICT", p2: "Chemistry", p3: "English", p4: "French" },
};

const TOTAL_LESSONS = DAYS.length * ROWS.filter((row) => !row.isBreak).length;

const quick = { duration: 0.18, ease: "easeOut" };

const lessonOf = (day, rowId) => {
  const lesson = LESSONS[day][rowId];
  return typeof lesson === "string" ? { name: lesson, joint: false } : lesson;
};

function FreePeriodPlayground() {
  const [free, setFree] = useState(() => new Set(["Tue-p3"]));
  const [message, setMessage] = useState({
    tone: "accent",
    text: tr("Tue 10:15 – 11:15 is free: French is removed there, so the class has one French lesson less that week."),
    id: 0,
  });
  const [shake, setShake] = useState({ key: null, n: 0 });

  const say = (tone, text) => setMessage({ tone, text, id: Date.now() });

  const toggle = (day, row) => {
    const key = `${day}-${row.id}`;
    const lesson = lessonOf(day, row.id);

    if (lesson.joint) {
      setShake((current) => ({ key, n: current.n + 1 }));
      say(
        "warn",
        tr("{{name}} is a joint course shared with other classes. A free period here would clash, so it is skipped and shown in Problems & solutions.", { name: lesson.name }),
      );
      return;
    }

    setFree((current) => {
      const next = new Set(current);
      if (next.has(key)) {
        next.delete(key);
        say("info", tr("{{name}} is back on {{day}}, {{rangeOf}}.", { name: lesson.name, day, rangeOf: rangeOf(row) }));
      } else {
        next.add(key);
        say("accent", tr("{{day}} {{rangeOf}} is now free. {{name}} is removed there, so the class has one {{name}} lesson less that week.", { day, rangeOf: rangeOf(row), name: lesson.name }));
      }
      return next;
    });
  };

  const tapBreak = (day) => {
    setShake((current) => ({ key: `${day}-brk`, n: current.n + 1 }));
    say("info", tr("The break is already free time. Free periods are for teaching periods."));
  };

  const lessons = TOTAL_LESSONS - free.size;

  return (
    <MotionConfig reducedMotion="user">
      <div className="fpp">
        <div className="fpp__bar">
          <span className="fpp__hint"><T>Click a lesson to make it a free period</T></span>
          <span className="fpp__count" aria-live="polite">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={lessons}
                className="fpp__count-value"
                initial={{ y: -8, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 8, opacity: 0 }}
                transition={quick}
              >
                {lessons}
              </motion.span>
            </AnimatePresence>
            <span>lessons this week</span>
            {free.size > 0 && (
              <button type="button" className="fpp__reset" onClick={() => { setFree(new Set()); setMessage(null); }}>
                <T>Reset</T>
              </button>
            )}
          </span>
        </div>

        <div className="fpp__grid" role="grid" aria-label={tr("Example week")}>
          {DAYS.map((day) => (
            <span key={day} className="fpp__day" role="columnheader">
              {day}
            </span>
          ))}

          {ROWS.map((row) => (
            <Row key={row.id} row={row} free={free} shake={shake} onToggle={toggle} onBreak={tapBreak} />
          ))}
        </div>

        <div className="fpp__message-slot">
          <AnimatePresence mode="wait" initial={false}>
            {message && (
              <motion.p
                key={message.id}
                className={`fpp__message fpp__message--${message.tone}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={quick}
                role="status"
              >
                {message.text}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <p className="fpp__foot"><T>A free period always covers one whole period, from its start to its end time.</T></p>
      </div>
    </MotionConfig>
  );
}

function Row({ row, free, shake, onToggle, onBreak }) {
  return (
    <>
      {DAYS.map((day) => {
        const key = `${day}-${row.id}`;
        const signal = shake.key === key ? shake.n : 0;
        return row.isBreak ? (
          <Cell
            key={key}
            className="fpp__cell fpp__cell--break"
            label={`${day} break, ${rangeOf(row)}`}
            onClick={() => onBreak(day)}
            shakeSignal={signal}
          >
            <span className="fpp__content"><T>Break</T></span>
            <span className="fpp__range">{rangeOf(row)}</span>
          </Cell>
        ) : (
          <LessonCell
            key={key}
            day={day}
            row={row}
            isFree={free.has(key)}
            shakeSignal={signal}
            onClick={() => onToggle(day, row)}
          />
        );
      })}
    </>
  );
}

function LessonCell({ day, row, isFree, shakeSignal, onClick }) {
  const lesson = lessonOf(day, row.id);
  return (
    <Cell
      className={`fpp__cell ${isFree ? "is-free" : ""} ${lesson.joint ? "is-joint" : ""}`}
      label={`${day} ${rangeOf(row)}: ${isFree ? "free period" : lesson.name}${lesson.joint ? " (joint course)" : ""}`}
      pressed={isFree}
      onClick={onClick}
      shakeSignal={shakeSignal}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isFree ? (
          <motion.span
            key="free"
            className="fpp__content"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={quick}
          >
            <T>Free</T>
          </motion.span>
        ) : (
          <motion.span
            key="lesson"
            className="fpp__content"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10, filter: "blur(2px)" }}
            transition={quick}
          >
            {lesson.name}
            {lesson.joint && <span className="fpp__tag"><T>Joint</T></span>}
          </motion.span>
        )}
      </AnimatePresence>
      <span className="fpp__range">{rangeOf(row)}</span>
    </Cell>
  );
}

/** A clickable cell that shakes briefly when `shakeSignal` changes. */
function Cell({ className, label, pressed, onClick, shakeSignal, children }) {
  const controls = useAnimationControls();

  useEffect(() => {
    if (shakeSignal) {
      controls.start({ x: [0, -4, 4, -3, 3, 0], transition: { duration: 0.32 } });
    }
  }, [shakeSignal, controls]);

  return (
    <motion.button
      type="button"
      className={className}
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      animate={controls}
      whileTap={{ scale: 0.96 }}
      transition={{ duration: 0.12 }}
    >
      {children}
    </motion.button>
  );
}

export default FreePeriodPlayground;
