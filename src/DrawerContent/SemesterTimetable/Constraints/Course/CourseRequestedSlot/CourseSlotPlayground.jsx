import { AnimatePresence, motion, MotionConfig, useAnimationControls } from "framer-motion";
import { useEffect, useState } from "react";
import { SegmentedTabs } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import T, { tr } from "../../../../../i18n/T";

/**
 * A small week to see what a course time slot does: pick a course, click a
 * period, and that course takes the period with its teacher and a free hall.
 * A period where the course's teacher teaches another class, where no hall
 * of the specialty is free, a joint course or a break cannot take the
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

// Each course, who teaches it, and when that teacher teaches another class.
const COURSES = [
  { id: "maths", get name() { return tr("Maths"); }, teacher: "Abel N.", busy: "Tue-p3" },
  { id: "physics", get name() { return tr("Physics"); }, teacher: "Bih M.", busy: "Wed-p1" },
  { id: "chem", get name() { return tr("Chemistry"); }, teacher: "Che T.", busy: "Thu-p4" },
];

// Every hall of the specialty is in use by other classes then.
const NO_HALL = "Fri-p3";

const courseOf = (id) => COURSES.find((course) => course.id === id);
const rangeOf = (row) => `${row.start} – ${row.end}`;
const lessonOf = (day, rowId) => {
  const lesson = LESSONS[day][rowId];
  return typeof lesson === "string" ? { name: lesson, joint: false } : lesson;
};

const quick = { duration: 0.18, ease: "easeOut" };

function CourseSlotPlayground() {
  const [courseId, setCourseId] = useState("chem");
  // period key -> course id
  const [requests, setRequests] = useState(() => ({ "Mon-p1": "chem" }));
  const [message, setMessage] = useState({
    tone: "accent",
    text: tr("Mon 08:00 – 09:00 is requested for Chemistry: Che T. teaches it in place of Maths."),
    id: 0,
  });
  const [shake, setShake] = useState({ key: null, n: 0 });

  const course = courseOf(courseId);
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
      refuse(key, "warn", tr("{{name}} is a joint course shared with other classes, so {{name2}} can't take {{where}}. The request is skipped and shown in Problems & solutions.", { name: lesson.name, name2: course.name, where }));
      return;
    }
    if (key === NO_HALL) {
      refuse(key, "warn", tr("Every hall of this specialty is in use at {{where}}, so {{name}} has nowhere to meet. The request is skipped and shown in Problems & solutions.", { where, name: course.name }));
      return;
    }
    if (course.busy === key) {
      refuse(key, "warn", tr("{{teacher}}, who teaches {{name}}, already teaches another class at {{where}}. The request is skipped and shown in Problems & solutions.", { teacher: course.teacher, name: course.name, where }));
      return;
    }

    const next = { ...requests };
    if (next[key] === courseId) {
      delete next[key];
      say("info", tr("{{name}} is back at {{where}}.", { name: lesson.name, where }));
    } else {
      next[key] = courseId;
      say(
        "accent",
        lesson.name === course.name
          ? tr("{{where}} is requested for {{name}}, which already runs there.", { where, name: course.name })
          : tr("{{where}} is requested for {{name}}: {{teacher}} teaches it in place of {{name2}}.", { where, name: course.name, teacher: course.teacher, name2: lesson.name }),
      );
    }
    setRequests(next);
  };

  const tapBreak = (day) => refuse(`${day}-brk`, "info", tr("No course runs during the break. A time slot must cover a teaching period."));

  const count = Object.keys(requests).length;

  return (
    <MotionConfig reducedMotion="user">
      <div className="fpp">
        <SegmentedTabs
          ariaLabel={tr("Courses")}
          tabs={COURSES.map((item) => ({
            key: item.id,
            label: item.name,
            fullLabel: tr("{{name}}, taught by {{teacher}}", { name: item.name, teacher: item.teacher }),
            count: Object.values(requests).filter((id) => id === item.id).length,
          }))}
          activeKey={courseId}
          onChange={setCourseId}
        />

        <div className="fpp__bar">
          <span className="fpp__hint">
            Click a period to request it for {course.name} ({course.teacher})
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
            <span>{count === 1 ? "slot" : "slots"}</span>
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
              const owner = requests[key] ? courseOf(requests[key]) : null;
              const busy = course.busy === key;
              const noHall = key === NO_HALL;
              const shown = owner ? owner.name : lesson.name;
              return (
                <Cell
                  key={key}
                  className={`fpp__cell ${owner ? "is-requested" : ""} ${owner && owner.id !== courseId ? "is-other" : ""} ${lesson.joint ? "is-joint" : ""}`}
                  label={`${day} ${rangeOf(row)}: ${shown}${owner ? `, requested, taught by ${owner.teacher}` : ""}${busy ? `, ${course.teacher} busy` : ""}${noHall ? ", no hall free" : ""}${lesson.joint ? " (joint course)" : ""}`}
                  pressed={owner?.id === courseId}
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
                      {busy && !owner && <span className="fpp__tag fpp__tag--busy"><T>Busy</T></span>}
                      {noHall && !owner && <span className="fpp__tag fpp__tag--busy"><T>No hall</T></span>}
                    </motion.span>
                  </AnimatePresence>
                  <span className="fpp__range">{owner ? owner.teacher : rangeOf(row)}</span>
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

        <p className="fpp__foot"><T>A time slot always covers one whole period, and the course gets its teacher and a free hall of the specialty.</T></p>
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

export default CourseSlotPlayground;
