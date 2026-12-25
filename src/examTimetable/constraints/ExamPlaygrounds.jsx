import { AnimatePresence, motion, MotionConfig, useAnimationControls } from "framer-motion";
import { useEffect, useState } from "react";
import { SegmentedTabs } from "../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import TeacherAvatar from "../../components/Card/TeacherAvatar";
import T, { tr } from "../../i18n/T";

/*
 * The first step of each exam constraint drawer: a small example exam week to
 * click, so what a constraint does is seen rather than read, like the
 * semester timetable's playgrounds (and in their styles, fpp__*). The data is
 * made up and nothing here is saved. Every animation stays under 0.35s.
 */

const quick = { duration: 0.18, ease: "easeOut" };
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const COURSES = ["Maths", "English", "Biology", "Physics", "History", "French", "ICT", "Chemistry", "Economics"];

const pad = (value) => String(value).padStart(2, "0");
const clock = (minutes) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
const range = (start, end) => `${clock(start)} – ${clock(end)}`;
const lengthLabel = (minutes) => [Math.floor(minutes / 60) && `${Math.floor(minutes / 60)} h`, minutes % 60 && `${minutes % 60} min`].filter(Boolean).join(" ");
const columns = (count) => ({ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` });

/** A message under the example that says what the last click did. */
function useSay(initial) {
  const [message, setMessage] = useState(initial ? { ...initial, id: 0 } : null);
  return [message, (tone, text) => setMessage({ tone, text, id: Date.now() }), () => setMessage(null)];
}

/** A cell's shake when a click is refused: `signal` changes on each refusal. */
function useShake() {
  const [shake, setShake] = useState({ key: null, n: 0 });
  return [shake, (key) => setShake((current) => ({ key, n: current.n + 1 }))];
}

/** The playground frame: hint and count, the choices, the example and the message. */
function Frame({ hint, count, countLabel, onReset, controls, message, children }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="fpp">
        <div className="fpp__bar">
          <span className="fpp__hint">{hint}</span>
          {count !== undefined && (
            <span className="fpp__count" aria-live="polite">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={String(count)}
                  className="fpp__count-value"
                  initial={{ y: -8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 8, opacity: 0 }}
                  transition={quick}
                >
                  {count}
                </motion.span>
              </AnimatePresence>
              <span>{countLabel}</span>
              {onReset && (
                <button type="button" className="fpp__reset" onClick={onReset}>
                  <T>Reset</T>
                </button>
              )}
            </span>
          )}
        </div>
        {controls}
        {children}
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
      </div>
    </MotionConfig>
  );
}

/** One choice row (exam length, limit, ratio...), as segmented tabs. */
function Choice({ label, value, options, onChange }) {
  return (
    <div className="d-flex align-items-center gap-2 flex-wrap">
      <span className="fpp__hint">{label}</span>
      <SegmentedTabs
        ariaLabel={label}
        activeKey={String(value)}
        onChange={(key) => onChange(options.find((option) => String(option.value) === key).value)}
        tabs={options.map((option) => ({ key: String(option.value), label: option.label }))}
      />
    </div>
  );
}

/** A clickable cell that shakes briefly when `shakeSignal` changes. */
function Cell({ className = "", label, pressed, onClick, shakeSignal, style, children }) {
  const controls = useAnimationControls();
  useEffect(() => {
    if (shakeSignal) controls.start({ x: [0, -4, 4, -3, 3, 0], transition: { duration: 0.32 } });
  }, [shakeSignal, controls]);
  return (
    <motion.button
      type="button"
      className={`fpp__cell ${className}`}
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      animate={controls}
      whileTap={{ scale: 0.96 }}
      transition={{ duration: 0.12 }}
      style={style}
    >
      {children}
    </motion.button>
  );
}

/** A cell's main text, swapped with a short fade when it changes. */
function Swap({ id, children }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={id}
        className="fpp__content"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={quick}
      >
        {children}
      </motion.span>
    </AnimatePresence>
  );
}

const DayHeads = ({ days = DAYS }) => days.map((day) => <span key={day} className="fpp__day" role="columnheader">{day}</span>);

/* ---------------------------------------------------------------- Exam hours */

/** Exam hours: the 2-hour exam times of a week follow the start and end time; a day can be a holiday. */
export function OperationalPeriodPlayground() {
  const [start, setStart] = useState(8 * 60);
  const [end, setEnd] = useState(17 * 60);
  const [holidays, setHolidays] = useState(() => new Set());
  const [message, say] = useSay({ tone: "accent", text: tr("08:00 – 17:00 with 2-hour exams: four exam times a day.") });
  const [shake, refuse] = useShake();
  const rows = Array.from({ length: 6 }, (_, index) => ({ start: start + index * 120, end: start + (index + 1) * 120 }));
  const perDay = rows.filter((row) => row.end <= end).length;
  const total = perDay * (DAYS.length - holidays.size);

  const setHours = (nextStart, nextEnd) => {
    const fits = Math.floor((nextEnd - nextStart) / 120);
    setStart(nextStart);
    setEnd(nextEnd);
    say("accent", tr("{{range}}: {{count}} exam times a day. No exam starts before or ends after these hours.", { range: range(nextStart, nextEnd), count: fits }));
  };
  const toggleDay = (day) =>
    setHolidays((current) => {
      const next = new Set(current);
      if (next.has(day)) {
        next.delete(day);
        say("info", tr("{{day}} has exams again.", { day }));
      } else {
        next.add(day);
        say("accent", tr("{{day}} is excluded, like a holiday: no exam is placed on it.", { day }));
      }
      return next;
    });

  return (
    <Frame
      hint={tr("Change the hours, or click a day to exclude it")}
      count={total}
      countLabel={tr("exam times this week")}
      message={message}
      controls={
        <div className="d-flex flex-column gap-2">
          <Choice label={tr("Start")} value={start} onChange={(value) => setHours(value, end)} options={[7, 8, 9].map((hour) => ({ value: hour * 60, label: clock(hour * 60) }))} />
          <Choice label={tr("End")} value={end} onChange={(value) => setHours(start, value)} options={[15, 17, 19].map((hour) => ({ value: hour * 60, label: clock(hour * 60) }))} />
        </div>
      }
    >
      <div className="fpp__grid" role="grid" aria-label={tr("Example exam week")}>
        <DayHeads />
        {rows.map((row, index) =>
          DAYS.map((day) => {
            const key = `${day}-${index}`;
            const holiday = holidays.has(day);
            const open = row.end <= end && !holiday;
            return (
              <Cell
                key={key}
                className={open ? "" : "is-joint"}
                label={`${day} ${range(row.start, row.end)}: ${open ? tr("exam time") : holiday ? tr("excluded") : tr("outside the exam hours")}`}
                shakeSignal={shake.key === key ? shake.n : 0}
                onClick={() => {
                  if (row.end > end && !holiday) {
                    refuse(key);
                    say("warn", tr("{{range}} ends after {{end}}, outside the exam hours, so no exam is placed then.", { range: range(row.start, row.end), end: clock(end) }));
                  } else toggleDay(day);
                }}
              >
                <Swap id={open ? "open" : holiday ? "holiday" : "closed"}>{open ? tr("Exam") : holiday ? tr("Holiday") : tr("Closed")}</Swap>
                <span className="fpp__range">{range(row.start, row.end)}</span>
              </Cell>
            );
          }),
        )}
      </div>
    </Frame>
  );
}

/* --------------------------------------------------------------- Exam length */

/** Exam length: exams follow one another through the day; one course can have its own length. */
export function SessionDurationPlayground() {
  const [length, setLength] = useState(120);
  const [own, setOwn] = useState(() => new Map([["Biology", 180]]));
  const [message, say] = useSay({ tone: "accent", text: tr("Biology is a 3-hour practical; every other exam lasts 2 hours.") });
  const dayStart = 8 * 60;
  const dayEnd = 17 * 60;

  // The exams of one date, one after another from 08:00; what doesn't fit goes to the next date.
  const placed = [];
  const later = [];
  let time = dayStart;
  COURSES.slice(0, 6).forEach((course) => {
    const minutes = own.get(course) ?? length;
    if (time + minutes <= dayEnd) {
      placed.push({ course, start: time, end: time + minutes, own: own.has(course) });
      time += minutes;
    } else later.push(course);
  });

  const toggle = (course) =>
    setOwn((current) => {
      const next = new Map(current);
      if (next.has(course)) {
        next.delete(course);
        say("info", tr("{{course}} lasts {{length}} again, like the other exams.", { course, length: lengthLabel(length) }));
      } else {
        next.set(course, 180);
        say("accent", tr("{{course}} now has its own 3-hour exam. The exams after it move later.", { course }));
      }
      return next;
    });

  return (
    <Frame
      hint={tr("Change the length, or click an exam to give it 3 hours")}
      count={placed.length}
      countLabel={tr("exams fit 08:00 – 17:00")}
      onReset={own.size !== 1 || !own.has("Biology") || length !== 120 ? () => { setLength(120); setOwn(new Map([["Biology", 180]])); say("info", tr("Back to 2-hour exams with a 3-hour Biology practical.")); } : undefined}
      message={message}
      controls={
        <Choice
          label={tr("Exam length")}
          value={length}
          onChange={(value) => {
            setLength(value);
            say("accent", tr("Every exam lasts {{length}} unless it has its own length.", { length: lengthLabel(value) }));
          }}
          options={[60, 90, 120, 180].map((value) => ({ value, label: lengthLabel(value) }))}
        />
      }
    >
      <div className="fpp__grid" style={columns(3)} role="list" aria-label={tr("One exam date")}>
        <AnimatePresence initial={false}>
          {placed.map((exam) => (
            <motion.div key={exam.course} layout transition={quick} role="listitem">
              <Cell className={exam.own ? "is-requested" : ""} pressed={exam.own} label={`${exam.course}, ${range(exam.start, exam.end)}`} onClick={() => toggle(exam.course)} style={{ width: "100%" }}>
                <span className="fpp__content">
                  {exam.course}
                  {exam.own && <span className="fpp__tag">{lengthLabel(exam.end - exam.start)}</span>}
                </span>
                <span className="fpp__range">{range(exam.start, exam.end)}</span>
              </Cell>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {later.length > 0 && (
        <span className="fpp__hint">
          {tr("Next date: {{courses}}", { courses: later.join(", ") })}
        </span>
      )}
    </Frame>
  );
}

/* ----------------------------------------------------------- Exams per day */

/** Exams per day: the same eight exams packed into fewer days, or spread over the week. */
export function DailyLoadPlayground() {
  const [max, setMax] = useState(2);
  const [message, say] = useSay({ tone: "accent", text: tr("At most 2 exams a day: the eight exams take four days.") });
  const courses = COURSES.slice(0, 8);
  const ROWS = 3;

  // day -> courses: filled day by day up to the limit, or spread evenly without one.
  const days = DAYS.map(() => []);
  const overflow = [];
  courses.forEach((course, index) => {
    if (max === 0) days[index % DAYS.length].push(course);
    else {
      const day = Math.floor(index / max);
      if (day < DAYS.length && days[day].length < Math.min(max, ROWS)) days[day].push(course);
      else overflow.push(course);
    }
  });
  const busiest = Math.max(...days.map((list) => list.length));

  const choose = (value) => {
    setMax(value);
    const used = value === 0 ? DAYS.length : Math.min(DAYS.length, Math.ceil(courses.length / value));
    const left = value === 0 ? 0 : Math.max(0, courses.length - value * DAYS.length);
    say(
      left ? "warn" : "accent",
      value === 0
        ? tr("No limit: the exams are spread over the whole exam period.")
        : left
          ? tr("At most {{max}} a day leaves {{count}} exams without a date: generation reports them, so add dates or raise the limit.", { max: value, count: left })
          : tr("At most {{max}} a day: dates are filled up to {{max}} before the next one, so the exams take {{days}} days.", { max: value, days: used }),
    );
  };

  return (
    <Frame
      hint={tr("Change the limit and watch the week")}
      count={busiest}
      countLabel={tr("exams on the busiest day")}
      message={message}
      controls={<Choice label={tr("Most a day")} value={max} onChange={choose} options={[{ value: 1, label: "1" }, { value: 2, label: "2" }, { value: 3, label: "3" }, { value: 0, label: tr("No limit") }]} />}
    >
      <div className="fpp__grid" role="grid" aria-label={tr("Example exam week")}>
        <DayHeads />
        {Array.from({ length: ROWS }, (_, row) =>
          DAYS.map((day, index) => {
            const course = days[index][row];
            return (
              <Cell
                key={`${day}-${row}`}
                className={course ? "is-requested" : ""}
                label={`${day}: ${course ?? tr("no exam")}`}
                onClick={() => say("info", tr("{{day}} has {{count}} exams.", { day, count: days[index].length }))}
              >
                <Swap id={course ?? "none"}>{course ?? "—"}</Swap>
                <span className="fpp__range">{clock(8 * 60 + row * 180)}</span>
              </Cell>
            );
          }),
        )}
      </div>
      {overflow.length > 0 && <span className="fpp__hint text-warning-emphasis">{tr("No date: {{courses}}", { courses: overflow.join(", ") })}</span>}
    </Frame>
  );
}

/* --------------------------------------------------------- Invigilators */

const PEOPLE = ["Ngwa Brenda", "Tabi Paul", "Fon Eric", "Ayuk Mary", "Che Linus", "Ebot Ruth"];
const TEACHER = "Tabi Paul";

/** Invigilators per hall: each hall gets one invigilator per so many candidates; the course teacher is never picked. */
export function InvigilationPlayground() {
  const [ratio, setRatio] = useState(30);
  const [message, say] = useSay({ tone: "accent", text: tr("One per 30 candidates: the Main Hall with 70 gets 3 invigilators.") });
  const halls = [
    { name: tr("Main Hall"), candidates: 70 },
    { name: tr("Room B12"), candidates: 35 },
    { name: tr("Lab 2"), candidates: 12 },
  ];
  const pool = PEOPLE.filter((person) => person !== TEACHER);
  let next = 0;
  const staffed = halls.map((hall) => {
    const need = Math.max(1, Math.ceil(hall.candidates / ratio));
    const people = Array.from({ length: need }, () => pool[next++] ?? null);
    return { ...hall, need, people };
  });
  const needed = staffed.reduce((sum, hall) => sum + hall.need, 0);
  const short = Math.max(0, needed - pool.length);

  return (
    <Frame
      hint={tr("Change how many candidates one invigilator watches")}
      count={needed}
      countLabel={tr("invigilators for this exam")}
      message={message}
      controls={
        <Choice
          label={tr("Candidates each")}
          value={ratio}
          onChange={(value) => {
            setRatio(value);
            const total = halls.reduce((sum, hall) => sum + Math.max(1, Math.ceil(hall.candidates / value)), 0);
            say(
              total > pool.length ? "warn" : "accent",
              total > pool.length
                ? tr("One per {{ratio}} needs {{total}} invigilators, but only {{count}} can invigilate this exam: generation reports the shortfall.", { ratio: value, total, count: pool.length })
                : tr("One per {{ratio}} candidates: {{total}} invigilators, at least one in every hall.", { ratio: value, total }),
            );
          }}
          options={[15, 20, 30, 50].map((value) => ({ value, label: String(value) }))}
        />
      }
    >
      <div className="d-flex flex-column gap-1" role="list" aria-label={tr("Halls of one exam")}>
        {staffed.map((hall) => (
          <div key={hall.name} role="listitem" className="fpp__cell flex-row justify-content-between gap-2 px-2" style={{ cursor: "default", height: "2.75rem" }}>
            <span className="d-flex flex-column align-items-start" style={{ minWidth: 0 }}>
              <span className="fpp__content fw-medium">{hall.name}</span>
              <span className="fpp__range">{tr("{{count}} candidates", { count: hall.candidates })}</span>
            </span>
            <span className="d-flex align-items-center gap-1">
              <AnimatePresence initial={false}>
                {hall.people.map((person, index) => (
                  <motion.span
                    key={`${hall.name}-${index}`}
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: person ? 1 : 0.45, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.6 }}
                    transition={quick}
                    title={person ?? tr("Missing")}
                  >
                    {person ? <TeacherAvatar teacher={{ name: person }} size="1.5rem" /> : <span className="course-card__avatar-empty d-block" style={{ width: "1.5rem", height: "1.5rem" }} />}
                  </motion.span>
                ))}
              </AnimatePresence>
            </span>
          </div>
        ))}
      </div>
      <span className="fpp__hint">
        {tr("{{name}} teaches this course, so is never picked.", { name: TEACHER })}
        {short > 0 && <span className="text-warning-emphasis"> {tr("{{count}} short.", { count: short })}</span>}
      </span>
    </Frame>
  );
}

/* ----------------------------------------------------------- Requested time */

const TIMES = [
  { start: 8 * 60, end: 10 * 60 },
  { start: 11 * 60, end: 13 * 60 },
  { start: 14 * 60, end: 16 * 60 },
];
const JOINT = { get day() { return tr("Wed"); }, row: 1, get course() { return tr("Statistics"); } };

/** Requested time: Maths is pinned where you click; the scheduler places the other exams around it. */
export function CourseRequestedPlayground() {
  const [pin, setPin] = useState({ day: "Tue", row: 1 });
  const [message, say] = useSay({ tone: "accent", text: tr("Maths is requested on Tue at 11:00: it is placed first, then the other exams.") });
  const [shake, refuse] = useShake();
  const others = COURSES.filter((course) => course !== "Maths").slice(0, 7);

  // Requested and joint exams first, then the rest in the free times, day by day.
  const grid = new Map([[`${JOINT.day}-${JOINT.row}`, { course: JOINT.course, joint: true }]]);
  if (pin) grid.set(`${pin.day}-${pin.row}`, { course: "Maths", pinned: true });
  const queue = pin ? others : ["Maths", ...others];
  TIMES.forEach((_, row) =>
    DAYS.forEach((day) => {
      const key = `${day}-${row}`;
      if (!grid.has(key) && queue.length) grid.set(key, { course: queue.shift() });
    }),
  );

  const click = (day, row) => {
    const key = `${day}-${row}`;
    if (day === JOINT.day && row === JOINT.row) {
      refuse(key);
      say("warn", tr("Statistics is a joint exam shared with other specialties. Its time is fixed, so Maths can't go there."));
      return;
    }
    if (pin && pin.day === day && pin.row === row) {
      setPin(null);
      say("info", tr("Maths has no requested time: the scheduler places it like the others."));
      return;
    }
    setPin({ day, row });
    say("accent", tr("Maths is requested on {{day}} at {{time}}. The other exams are placed around it.", { day, time: clock(TIMES[row].start) }));
  };

  return (
    <Frame
      hint={tr("Click a time to request Maths there")}
      count={pin ? `${pin.day} ${clock(TIMES[pin.row].start)}` : "—"}
      countLabel={tr("Maths")}
      message={message}
    >
      <div className="fpp__grid" role="grid" aria-label={tr("Example exam week")}>
        <DayHeads />
        {TIMES.map((time, row) =>
          DAYS.map((day) => {
            const key = `${day}-${row}`;
            const exam = grid.get(key);
            return (
              <Cell
                key={key}
                className={exam?.pinned ? "is-requested" : exam?.joint ? "is-joint" : ""}
                pressed={Boolean(exam?.pinned)}
                label={`${day} ${range(time.start, time.end)}: ${exam?.course ?? tr("free")}`}
                shakeSignal={shake.key === key ? shake.n : 0}
                onClick={() => click(day, row)}
              >
                <Swap id={exam?.course ?? "free"}>{exam?.course ?? "—"}</Swap>
                <span className="fpp__range">{exam?.joint ? tr("Joint · fixed") : clock(time.start)}</span>
              </Cell>
            );
          }),
        )}
      </div>
    </Frame>
  );
}

/* ----------------------------------------------------- Requested assignment */

const ASSIGN_HALLS = [
  { get name() { return tr("Main Hall"); }, seats: 120 },
  { get name() { return tr("Room B12"); }, seats: 40 },
  { get name() { return tr("Lab 2"); }, seats: 30 },
];

/** Requested assignment: Physics (70 candidates) with the halls and invigilators you pick; the scheduler adds what's missing. */
export function RequestedAssignmentPlayground() {
  const [halls, setHalls] = useState(() => new Set([tr("Room B12")]));
  const [people, setPeople] = useState(() => new Set([tr("Ngwa Brenda")]));
  const [message, say] = useSay({ tone: "accent", text: tr("Physics, Tue 10:00, 70 candidates. Pick its halls and invigilators.") });
  const [shake, refuse] = useShake();
  const candidates = 70;
  const seats = ASSIGN_HALLS.filter((hall) => halls.has(hall.name)).reduce((sum, hall) => sum + hall.seats, 0);
  const seatsShort = Math.max(0, candidates - seats);
  const needed = Math.max(halls.size || 1, Math.ceil(candidates / 30));
  const peopleShort = Math.max(0, needed - people.size);

  const toggle = (setter, set, name, added, removed) => {
    const next = new Set(set);
    if (next.has(name)) next.delete(name);
    else next.add(name);
    setter(next);
    say(next.has(name) ? "accent" : "info", next.has(name) ? added : removed);
  };

  return (
    <Frame
      hint={tr("Click halls and invigilators for Physics")}
      count={`${Math.min(seats, candidates)}/${candidates}`}
      countLabel={tr("candidates seated")}
      message={message}
    >
      <span className="fpp__day text-start"><T>Halls</T></span>
      <div className="fpp__grid" style={columns(3)}>
        {ASSIGN_HALLS.map((hall) => (
          <Cell
            key={hall.name}
            className={halls.has(hall.name) ? "is-requested" : ""}
            pressed={halls.has(hall.name)}
            label={tr("{{name}}, {{seats}} seats", { name: hall.name, seats: hall.seats })}
            onClick={() => toggle(setHalls, halls, hall.name, tr("{{hall}} is used for Physics.", { hall: hall.name }), tr("{{hall}} is no longer requested.", { hall: hall.name }))}
          >
            <span className="fpp__content">{hall.name}</span>
            <span className="fpp__range">{tr("{{count}} seats", { count: hall.seats })}</span>
          </Cell>
        ))}
      </div>
      <span className="fpp__day text-start"><T>Invigilators</T></span>
      <div className="fpp__grid" style={columns(3)}>
        {PEOPLE.slice(0, 6).map((person) => {
          const teaches = person === TEACHER;
          return (
            <Cell
              key={person}
              className={teaches ? "is-joint" : people.has(person) ? "is-requested" : ""}
              pressed={people.has(person)}
              label={teaches ? `${person}, ${tr("teaches Physics")}` : person}
              shakeSignal={shake.key === person ? shake.n : 0}
              onClick={() =>
                teaches
                  ? (refuse(person), say("warn", tr("{{name}} teaches Physics, and a teacher never invigilates their own course.", { name: person })))
                  : toggle(setPeople, people, person, tr("{{name}} invigilates Physics.", { name: person }), tr("{{name}} is no longer requested.", { name: person }))
              }
            >
              <span className="fpp__content">{person}</span>
              <span className="fpp__range">{teaches ? tr("Teaches Physics") : tr("Invigilator")}</span>
            </Cell>
          );
        })}
      </div>
      <span className={`fpp__hint ${seatsShort || peopleShort ? "text-warning-emphasis" : ""}`}>
        {seatsShort || peopleShort
          ? [
              seatsShort && tr("{{count}} candidates without a seat: the scheduler adds a hall.", { count: seatsShort }),
              peopleShort && tr("{{count}} more invigilators needed: the scheduler adds them.", { count: peopleShort }),
            ].filter(Boolean).join(" ")
          : tr("Every candidate has a seat and every hall has its invigilators.")}
      </span>
    </Frame>
  );
}

/* ----------------------------------------------- Hall and invigilator requests */

// The example week's exams: a gap on Wed 14:00 and Fri 11:00.
const WEEK = {
  Mon: ["Maths", "English", "Biology"],
  Tue: ["Physics", "History", "French"],
  Wed: ["ICT", "Chemistry", null],
  Thu: ["Economics", "Biology II", "Maths II"],
  Fri: ["English II", null, "Physics II"],
};

/**
 * Hall or invigilator requests: click an exam to ask for the hall (or the
 * person) then. A time without an exam is refused, and for a person, so is
 * an exam of a course they teach.
 */
function SubjectRequestPlayground({ subject, teaches, initial, intro }) {
  const [picked, setPicked] = useState(() => new Set([initial]));
  const [message, say] = useSay({ tone: "accent", text: intro });
  const [shake, refuse] = useShake();

  const click = (day, row) => {
    const key = `${day}-${row}`;
    const course = WEEK[day][row];
    const time = clock(TIMES[row].start);
    if (!course) {
      refuse(key);
      say("warn", tr("No exam takes place on {{day}} at {{time}}, so a request then would be reported.", { day, time }));
      return;
    }
    if (teaches && course.startsWith(teaches)) {
      refuse(key);
      say("warn", tr("{{name}} teaches {{course}}, and is never given the exam of a course they teach.", { name: subject, course }));
      return;
    }
    setPicked((current) => {
      const next = new Set(current);
      if (next.has(key)) {
        next.delete(key);
        say("info", tr("{{course}} on {{day}} goes back to the scheduler's choice.", { course, day }));
      } else {
        next.add(key);
        say("accent", tr("{{course}} on {{day}} at {{time}} gets {{name}} first, when free.", { course, day, time, name: subject }));
      }
      return next;
    });
  };

  return (
    <Frame
      hint={tr("Click an exam to request {{name}} for it", { name: subject })}
      count={picked.size}
      countLabel={tr("requests")}
      onReset={picked.size ? () => { setPicked(new Set()); say("info", tr("No requests: the scheduler chooses.")); } : undefined}
      message={message}
    >
      <div className="fpp__grid" role="grid" aria-label={tr("Example exam week")}>
        <DayHeads />
        {TIMES.map((time, row) =>
          DAYS.map((day) => {
            const key = `${day}-${row}`;
            const course = WEEK[day][row];
            const own = teaches && course?.startsWith(teaches);
            const isPicked = picked.has(key);
            return (
              <Cell
                key={key}
                className={isPicked ? "is-requested" : own ? "is-joint" : ""}
                pressed={isPicked}
                label={`${day} ${range(time.start, time.end)}: ${course ?? tr("no exam")}`}
                shakeSignal={shake.key === key ? shake.n : 0}
                onClick={() => click(day, row)}
              >
                <span className="fpp__content">{course ?? "—"}</span>
                <Swap id={isPicked ? "picked" : own ? "own" : "time"}>
                  <span className={`fpp__range ${own ? "text-warning-emphasis" : ""}`}>{isPicked ? subject : own ? tr("Teaches it") : clock(time.start)}</span>
                </Swap>
              </Cell>
            );
          }),
        )}
      </div>
    </Frame>
  );
}

export const HallRequestedPlayground = () => (
  <SubjectRequestPlayground subject={tr("Main Hall")} initial={"Wed-0"} intro={tr("ICT on Wed at 08:00 uses the Main Hall first, when it is free.")} />
);

export const InvigilatorRequestedPlayground = () => (
  <SubjectRequestPlayground subject={tr("Mr Tabi")} teaches={tr("Biology")} initial={"Thu-0"} intro={tr("Mr Tabi is picked first to invigilate Economics on Thu at 08:00.")} />
);
