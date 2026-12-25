import { AnimatePresence, motion, MotionConfig, useAnimationControls } from "framer-motion";
import { useEffect, useState } from "react";
import { SegmentedTabs } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import T, { tr } from "../../../../../i18n/T";

/**
 * A small week to see what a hall time window does: pick a hall, click a
 * period, and the lesson there is taught in that hall. A period where the
 * hall is used by another class, a joint course or a break cannot take the
 * request (it would be skipped and reported), so those explain themselves
 * when clicked. Every animation stays well under 0.4s.
 */

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

const ROWS = [
  { id: "p1", start: "08:00", end: "09:00" },
  { id: "p2", start: "09:00", end: "10:00" },
  { id: "brk", start: "10:00", end: "10:15", isBreak: true },
  { id: "p3", start: "10:15", end: "11:15" },
  { id: "p4", start: "11:15", end: "12:15" },
];

const LESSONS = {
  Mon: { p1: "Maths", p2: "English", p3: "Physics", p4: "History" },
  Tue: { p1: "Biology", p2: "Maths", p3: "French", p4: "ICT" },
  Wed: { p1: "Chemistry", p2: { get name() { return tr("Statistics"); }, joint: true }, p3: "Maths", p4: "English" },
  Thu: { p1: "Physics", p2: "History", p3: "Biology", p4: "Maths" },
  Fri: { p1: "ICT", p2: "Chemistry", p3: "English", p4: "French" },
};

// Each hall of the specialty, and when another class already uses it.
const HALLS = [
  { id: "lab", get name() { return tr("Lab A"); }, kind: "laboratory", busy: "Tue-p3" },
  { id: "h1", get name() { return tr("Hall 1"); }, kind: "lecture hall", busy: "Wed-p1" },
  { id: "amphi", get name() { return tr("Amphi"); }, kind: "amphitheatre", busy: "Thu-p4" },
];

const hallOf = (id) => HALLS.find((hall) => hall.id === id);
const rangeOf = (row) => `${row.start} – ${row.end}`;
const lessonOf = (day, rowId) => {
  const lesson = LESSONS[day][rowId];
  return typeof lesson === "string" ? { name: lesson, joint: false } : lesson;
};

const quick = { duration: 0.18, ease: "easeOut" };

function HallWindowPlayground() {
  const [hallId, setHallId] = useState("lab");
  // period key -> hall id
  const [requests, setRequests] = useState(() => ({ "Fri-p2": "lab" }));
  const [message, setMessage] = useState({
    tone: "accent",
    text: tr("Fri 09:00 – 10:00 is requested for Lab A: Chemistry is taught there."),
    id: 0,
  });
  const [shake, setShake] = useState({ key: null, n: 0 });

  const hall = hallOf(hallId);
  const say = (tone, text) => setMessage({ tone, text, id: Date.now() });
  const refuse = (key, tone, text) => {
    setShake((current) => ({ key, n: current.n + 1 }));
    say(tone, text);
  };

  const pick = (day, row) => {
    const key = `${day}-${row.id}`;
    const lesson = lessonOf(day, row.id);
    const where = `${day} ${rangeOf(row)}`;

    if (lesson.joint) {
      refuse(key, "warn", tr("{{name}} is a joint course whose hall is set on the joint course timetable, so {{where}} can't be requested for {{name2}}. The request is skipped and shown in Problems & solutions.", { name: lesson.name, where, name2: hall.name }));
      return;
    }
    if (hall.busy === key) {
      refuse(key, "warn", tr("{{name}} is used by another class at {{where}}. The request is skipped and shown in Problems & solutions.", { name: hall.name, where }));
      return;
    }

    const next = { ...requests };
    if (next[key] === hallId) {
      delete next[key];
      say("info", tr("{{name}} at {{where}} goes back to any free hall.", { name: lesson.name, where }));
    } else {
      next[key] = hallId;
      say("accent", tr("{{where}} is requested for {{name}}: {{name2}} is taught there.", { where, name: hall.name, name2: lesson.name }));
    }
    setRequests(next);
  };

  const tapBreak = (day) => refuse(`${day}-brk`, "info", tr("No lesson runs during the break. A time window must cover a teaching period."));

  const count = Object.keys(requests).length;

  return (
    <MotionConfig reducedMotion="user">
      <div className="fpp">
        <SegmentedTabs
          ariaLabel={tr("Halls")}
          tabs={HALLS.map((item) => ({
            key: item.id,
            label: item.name,
            fullLabel: `${item.name}, ${item.kind}`,
            count: Object.values(requests).filter((id) => id === item.id).length,
          }))}
          activeKey={hallId}
          onChange={setHallId}
        />

        <div className="fpp__bar">
          <span className="fpp__hint">
            Click a period to teach its lesson in {hall.name} ({hall.kind})
          </span>
          <span className="fpp__count" aria-live="polite">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={count}
                className="fpp__count-value"
                initial={{ y: -8, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 8, opacity: 0 }}
                transition={quick}
              >
                {count}
              </motion.span>
            </AnimatePresence>
            <span>{count === 1 ? "window" : "windows"}</span>
            {count > 0 && (
              <button type="button" className="fpp__reset" onClick={() => { setRequests({}); setMessage(null); }}>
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
          {ROWS.map((row) =>
            DAYS.map((day) => {
              const key = `${day}-${row.id}`;
              const signal = shake.key === key ? shake.n : 0;
              if (row.isBreak) {
                return (
                  <Cell key={key} className="fpp__cell fpp__cell--break" label={`${day} break, ${rangeOf(row)}`} onClick={() => tapBreak(day)} shakeSignal={signal}>
                    <span className="fpp__content"><T>Break</T></span>
                    <span className="fpp__range">{rangeOf(row)}</span>
                  </Cell>
                );
              }
              const lesson = lessonOf(day, row.id);
              const owner = requests[key] ? hallOf(requests[key]) : null;
              const busy = hall.busy === key;
              const shown = lesson.name;
              return (
                <Cell
                  key={key}
                  className={`fpp__cell ${owner ? "is-requested" : ""} ${owner && owner.id !== hallId ? "is-other" : ""} ${lesson.joint ? "is-joint" : ""}`}
                  label={`${day} ${rangeOf(row)}: ${shown}${owner ? `, in ${owner.name}` : ""}${busy ? `, ${hall.name} in use` : ""}${lesson.joint ? " (joint course)" : ""}`}
                  pressed={owner?.id === hallId}
                  onClick={() => pick(day, row)}
                  shakeSignal={signal}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={owner ? `r-${owner.id}` : "lesson"}
                      className="fpp__content"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={quick}
                    >
                      {shown}
                      {lesson.joint && <span className="fpp__tag"><T>Joint</T></span>}
                      {busy && !owner && <span className="fpp__tag fpp__tag--busy"><T>In use</T></span>}
                    </motion.span>
                  </AnimatePresence>
                  <span className="fpp__range">{owner ? owner.name : rangeOf(row)}</span>
                </Cell>
              );
            }),
          )}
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

        <p className="fpp__foot"><T>A time window always covers one whole period. The lesson keeps its course and teacher and only changes hall.</T></p>
      </div>
    </MotionConfig>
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

export default HallWindowPlayground;
