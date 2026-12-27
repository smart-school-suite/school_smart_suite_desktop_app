import {
  BookOpen,
  Building2,
  CalendarClock,
  CalendarX,
  CircleAlert,
  Clock,
  Coffee,
  GraduationCap,
  Hourglass,
  Pause,
  Repeat,
  Rows3,
  Timer,
  User,
  UserCheck,
  Users,
} from "lucide-react";
import { tr } from "../../../i18n/T";

// Short wording for the review drawer, derived only from fields the solutions
// API already returns. Anything it does not recognise falls back to the API's
// own text, so nothing is lost when wording changes on the server.
//
// Each kind is matched by an issue's `type` (its constraint key) or by the
// definition name the API writes into titles and step labels, e.g.
// "Keep the teacher requested slot (Emmanuel Ndi) as it is and adjust the rest".
const KINDS = [
  { key: "teacher_requested_time_windows", group: "teacher", name: "teacher requested slot", get label() { return tr("Teaching time"); }, icon: User },
  { key: "requested_free_period", group: "free", name: "requested free period", get label() { return tr("Free period"); }, icon: Coffee },
  { key: "course_requested_time_slots", group: "course", name: "course requested slot", get label() { return tr("Course time"); }, icon: BookOpen },
  { key: "requested_assignments", group: "course", name: "requested assignment", get label() { return tr("Requested lesson"); }, icon: CalendarClock },
  { key: "hall_requested_time_windows", group: "room", name: "hall requested slot", get label() { return tr("Hall time"); }, icon: Building2 },
  { key: "required_joint_course_periods", group: "course", name: "joint course", get label() { return tr("Joint course"); }, icon: GraduationCap },
  { key: "teacher_daily_hours", group: "teacher", name: "teacher daily hours", get label() { return tr("Daily teaching limit"); }, icon: Hourglass },
  { key: "teacher_weekly_hours", group: "teacher", name: "teacher weekly hours", get label() { return tr("Weekly teaching limit"); }, icon: Hourglass },
  { key: "course_daily_frequency", group: "limit", name: "course daily frequency", get label() { return tr("Daily course limit"); }, icon: Repeat },
  { key: "schedule_periods_per_day", group: "limit", name: "classes per day", get label() { return tr("Classes per day"); }, icon: Rows3 },
  { key: "schedule_free_periods_per_day", group: "limit", name: "daily free period limit", get label() { return tr("Free period limit"); }, icon: Rows3 },
  { key: "break_period", group: "schedule", name: "break period", get label() { return tr("Break"); }, icon: Pause },
  { key: "operational_period", group: "schedule", name: "operational period", get label() { return tr("School hours"); }, icon: Clock },
  { key: "schedule_period_duration_minutes", group: "schedule", name: "period duration", get label() { return tr("Lesson length"); }, icon: Timer },
  { key: null, group: "teacher", name: "teacher outside preferred hours", get label() { return tr("Preferred hours"); }, icon: Clock },
  // Exam and resit timetables: the exam scheduler's definition names. Their
  // exam hours arrive as `exam_operational_period` (see DiagnosticWrapper), so
  // they don't read as school hours.
  { key: "course_requested_slot", group: "course", name: "requested exam time", get label() { return tr("Requested exam time"); }, icon: BookOpen },
  { key: "requested_assignment", group: "course", name: "requested exam assignment", get label() { return tr("Requested assignment"); }, icon: CalendarClock },
  { key: "hall_requested_slot", group: "room", name: "hall request", get label() { return tr("Hall request"); }, icon: Building2 },
  { key: "invigilator_requested_slot", group: "invigilator", name: "invigilator request", get label() { return tr("Invigilator request"); }, icon: UserCheck },
  { key: null, group: "course", name: "joint course exam", get label() { return tr("Joint course"); }, icon: GraduationCap },
  { key: "course_placement", group: "course", name: "course exam", get label() { return tr("Course exam"); }, icon: BookOpen },
  { key: "exam_operational_period", group: "schedule", name: "exam hours", get label() { return tr("Exam hours"); }, icon: Clock },
  { key: "session_duration", group: "schedule", name: "exam length", get label() { return tr("Exam length"); }, icon: Timer },
  { key: "student_daily_load_range", group: "limit", name: "daily exam load", get label() { return tr("Exams per day"); }, icon: Rows3 },
];
// Longest names first, so "requested free period" wins over shorter overlaps.
const BY_NAME = [...KINDS].sort((a, b) => b.name.length - a.name.length);

const lower = (text) => (text ? text.charAt(0).toLowerCase() + text.slice(1) : text);

/** An API sentence with its constraint names in everyday words ("course requested slot" → "course time"). */
export const friendly = (text) =>
  BY_NAME.reduce(
    (out, kind) => out.replace(new RegExp(kind.name, "gi"), (match) => (match[0] === match[0].toUpperCase() ? kind.label : lower(kind.label))),
    text ?? "",
  );

export const kindFromText = (text) => {
  const haystack = (text ?? "").toLowerCase();
  return BY_NAME.find((kind) => haystack.includes(kind.name)) ?? null;
};

// A violation is reported under its constraint's key with this suffix.
const baseType = (type) => String(type ?? "").replace(/_violation$/, "");

export const kindOfIssue = (issue) =>
  KINDS.find((kind) => kind.key && kind.key === baseType(issue?.type)) ?? kindFromText(issue?.title);

// "the teacher requested slot (Emmanuel Ndi) on Tuesday" → "Emmanuel Ndi"
// Balanced, so "Algorithms (CSC201)" survives inside the outer parentheses.
const entityIn = (text) => {
  const source = text ?? "";
  const start = source.indexOf("(");
  if (start < 0) return null;
  let depth = 0;
  for (let index = start; index < source.length; index += 1) {
    if (source[index] === "(") depth += 1;
    if (source[index] === ")" && --depth === 0) return source.slice(start + 1, index);
  }
  return null;
};

const SPAN = /(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/;
const toSpan = (time) => {
  const match = SPAN.exec(time ?? "");
  if (!match) return null;
  return { start: +match[1] * 60 + +match[2], end: +match[3] * 60 + +match[4] };
};

const pad = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
/** "08:00–15:00", whatever spacing the API used. */
export const formatSpan = (span) => (span ? `${pad(span.start)}–${pad(span.end)}` : null);
export const tidySpan = (time) => formatSpan(toSpan(time)) ?? time;

const NUMBER_WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const countWord = (count) => NUMBER_WORDS[count] ?? String(count);
const possessive = (day) => (day ? `${day}'s` : "the");

// The obstacle definitions' reason() for school hours:
// "The school day on Tuesday only runs 10:00 – 14:00".
const SCHOOL_DAY = /^The school day on (\w+) only runs (\d{1,2}:\d{2}\s*[–-]\s*\d{1,2}:\d{2})$/;
// The exam scheduler's: "Exams on Monday 11 January can only run 08:00 – 12:00".
const EXAM_DAY = /^Exams on (.+) can only run (\d{1,2}:\d{2}\s*[–-]\s*\d{1,2}:\d{2})$/;

/** Where a session sits against the school day, in the words of a timetabler. */
const positionIn = (span, window) => {
  if (!span || !window) return null;
  if (span.end <= window.start) return tr("Before opening");
  if (span.start >= window.end) return tr("After closing");
  if (span.start < window.start && span.end > window.end) return tr("Longer than the school day");
  if (span.start < window.start) return tr("Starts before opening");
  if (span.end > window.end) return tr("Runs past closing");
  return null;
};

const partOfDay = (span) => (!span ? null : span.start < 12 * 60 ? "morning" : span.start < 17 * 60 ? "afternoon" : "evening");

/**
 * The constraint every issue of a connected problem runs into, when they all
 * give the same reason. It is then stated once, and each issue only says how
 * it relates to it. School hours are understood in detail; any other shared
 * reason is kept in the API's own words.
 *
 *   kind       — "school_hours" or "other"
 *   day        — the day the school hours apply to
 *   window     — the configured hours, { start, end } in minutes
 *   constraint — the constraint as one line ("Tuesday school hours: 10:00–14:00")
 *   sessions   — one entry per issue: { issue, kind, span, time, position, part }
 */
export const sharedCause = (problem) => {
  const issues = problem?.issues ?? [];
  if (!issues.length) return null;
  const common = (issues[0].reasons ?? []).filter((reason) => issues.every((issue) => issue.reasons?.includes(reason)));
  if (!common.length) return null;

  const examHours = common.map((reason) => EXAM_DAY.exec(reason)).find(Boolean);
  const hours = examHours ?? common.map((reason) => SCHOOL_DAY.exec(reason)).find(Boolean);
  const window = hours ? toSpan(hours[2]) : null;
  const day = hours?.[1] ?? problem?.day_label ?? null;
  const sessions = issues.map((issue) => {
    const span = toSpan(issue.time);
    return {
      issue,
      kind: kindOfIssue(issue),
      span,
      time: tidySpan(issue.time),
      position: positionIn(span, window),
      part: partOfDay(span),
    };
  });

  if (window) {
    const count = issues.length;
    const locked = issues.every((issue) => issue.can_be_changed === false);
    const courses = sessions.every((session) => session.kind?.group === "course");
    if (examHours) {
      return {
        kind: "school_hours",
        day,
        window,
        reasons: common,
        heading: tr("Exam hours conflict with requested exams"),
        sentence: tr("{{countWord}} {{value}}exam{{plural}} {{verb}} outside the exam hours of {{day}}.", { countWord: countWord(count), value: locked ? tr("locked ") : "", plural: count === 1 ? "" : "s", verb: count === 1 ? tr("falls") : tr("fall"), day }),
        constraint: `${tr("Exam hours on {{day}}", { day })}: ${formatSpan(window)}`,
        constraintLabel: tr("Exam hours on {{day}}", { day }),
        sessions,
      };
    }
    const noun = `${courses ? "course " : ""}session${count === 1 ? "" : "s"}`;
    return {
      kind: "school_hours",
      day,
      window,
      reasons: common,
      heading: tr("School hours conflict with scheduled sessions"),
      sentence: tr("{{countWord}} {{value}}{{noun}} {{value2}} outside {{possessive}} configured school hours.", { countWord: countWord(count), value: locked ? tr("locked ") : "", noun, value2: count === 1 ? tr("falls") : tr("fall"), possessive: possessive(day) }),
      constraint: `${day ? `${day} school hours` : tr("School hours")}: ${formatSpan(window)}`,
      constraintLabel: day ? tr("{{day}} school hours", { day }) : tr("School hours"),
      sessions,
    };
  }

  if (issues.length < 2) return null;
  return {
    kind: "other",
    day,
    window: null,
    reasons: common,
    heading: problem?.title,
    sentence: `${issues.length === 2 ? "Both" : `All ${issues.length}`} are held up by the same constraint, so they are fixed together.`,
    constraint: common.join(" · "),
    constraintLabel: null,
    sessions,
  };
};

/* ------------------------------------------------------------------ */
/* Facts                                                               */
/* ------------------------------------------------------------------ */

/** One icon per kind of entity, used the same way everywhere in the drawer. */
export const ENTITY_ICONS = { teacher: User, course: BookOpen, hall: Building2, invigilator: UserCheck };
const ENTITY_ORDER = { course: 0, teacher: 1, invigilator: 1, hall: 2 };
export const ENTITY_LABELS = {
  get teacher() { return tr("Teacher"); },
  get course() { return tr("Course"); },
  get hall() { return tr("Hall"); },
  get invigilator() { return tr("Invigilator"); },
};

// Text::course/teacher/hall/invigilator fall back to these when a name is unknown; they say nothing.
const PLACEHOLDER = /^(the |a |an )?(course|teacher|hall|invigilator|another)$/i;
const named = (name) => (name && !PLACEHOLDER.test(name.trim()) ? name.trim() : null);

const TIME = String.raw`(\d{1,2}:\d{2}\s*[–-]\s*\d{1,2}:\d{2}|that time)`;
const rx = (source) => new RegExp(`^${source.replaceAll("TIME", TIME)}$`);
const hours = (value) => `${value}h`;
const sentenceCase = (text) => (text ? text.charAt(0).toUpperCase() + text.slice(1) : text);
const entity = (type, name) => (named(name) ? { type, name: named(name) } : null);
const at = (time) => [{ value: tidySpan(time) }];

/**
 * Every reason the API gives (an obstacle definition's reason()), read back
 * into the constraint it states and its values, so it can be shown as a line
 * of label and figures instead of a sentence. `title` names the problem the
 * constraint causes. Values that break the rule are marked `over`.
 * Unknown wording becomes a plain-text fact, so nothing is ever dropped.
 */
const FACTS = [
  // ── Exam and resit timetables (the exam scheduler's reasons) ──────────
  {
    re: rx(String.raw`Exams on (.+) can only run TIME`),
    make: ([, day, time]) => ({ key: "school_hours", icon: Clock, label: tr("Exam hours on {{day}}", { day }), day, window: toSpan(time), values: at(time), title: tr("Outside the exam hours") }),
  },
  {
    re: rx(String.raw`(.+) already invigilates (?:the (.+) exam|another exam) at TIME`),
    make: ([, who, course, time]) => ({ key: "invigilator_busy", icon: UserCheck, entity: entity("invigilator", who), label: course ? tr("Invigilating {{course}}", { course }) : tr("Invigilating elsewhere"), values: at(time), title: tr("Invigilator double-booked") }),
  },
  {
    re: rx(String.raw`(.+?) teach(?:es)? (.+), so they cannot invigilate its exam`),
    make: ([, who, course]) => ({ key: "invigilator_teaches", icon: UserCheck, entity: / and |, /.test(who) ? null : entity("invigilator", who), label: tr("Teaches the course"), values: [{ value: course }], note: / and |, /.test(who) ? who : null, title: tr("Invigilator teaches the course") }),
  },
  {
    re: rx(String.raw`Only (\d+) of the (\d+) invigilators needed are free(?: on .+?)?(?: \((\d+) more are free but teach the course\))?`),
    make: ([, free, needed, teach]) => ({
      key: "invigilators_short",
      icon: Users,
      label: tr("Invigilators"),
      values: [{ label: tr("Needed"), value: needed }, { label: tr("Free"), value: free, over: true }],
      note: teach ? tr("{{count}} more are free but teach the course", { count: teach }) : null,
      title: tr("Not enough invigilators"),
    }),
  },
  {
    re: rx(String.raw`Only (\d+) of the (\d+) seats needed are free(?: on .+)?`),
    make: ([, free, needed]) => ({
      key: "seats_short",
      icon: Building2,
      label: tr("Seats"),
      values: [{ label: tr("Needed"), value: needed }, { label: tr("Free"), value: free, over: true }],
      title: tr("Not enough free seats"),
    }),
  },
  {
    re: rx(String.raw`The requested halls seat (\d+) candidate\(s\) but (\d+) sit the exam`),
    make: ([, seats, candidates]) => ({
      key: "halls_small",
      icon: Building2,
      label: tr("Requested halls"),
      values: [{ label: tr("Candidates"), value: candidates }, { label: tr("Seats"), value: seats, over: true }],
      title: tr("Requested halls are too small"),
    }),
  },
  {
    re: rx(String.raw`(.+) is already used (?:by the (.+) exam|by another exam) at TIME`),
    make: ([, hall, course, time]) => ({ key: "hall_busy", icon: Building2, entity: entity("hall", hall), label: course ? tr("Used by {{course}}", { course }) : tr("In use"), values: at(time), title: tr("Hall already in use") }),
  },
  {
    re: rx(String.raw`(.+) of this exam sit other exams at every time left in the period`),
    make: ([, who]) => ({ key: "candidates_full", icon: Users, label: tr("Candidates"), values: [{ value: who.replace(/^Some candidates$/, tr("Some")) }], note: tr("They sit other exams at every time left"), title: tr("Candidates have no free time left") }),
  },
  {
    re: rx(String.raw`(.+) of this exam already sit (?:the (.+) exam|another exam) on (.+?)(?: at TIME)?`),
    make: ([, who, course, day, time]) => ({
      key: "candidates_busy",
      icon: Users,
      entity: entity("course", course),
      label: tr("Candidates sitting another exam"),
      values: [{ value: who }, time ? { value: tidySpan(time) } : { value: day }].filter(Boolean),
      title: tr("Candidates sit another exam then"),
    }),
  },
  {
    re: rx(String.raw`(.+) has (\d+) exam\(s\), fewer than the minimum of (\d+)`),
    make: ([, day, count, min]) => ({ key: "exam_load_min", icon: Rows3, label: tr("Exams on {{day}}", { day }), day, values: [{ label: tr("Minimum"), value: min }, { label: tr("Placed"), value: count, over: true }], title: tr("Too few exams in a day") }),
  },
  {
    re: rx(String.raw`(.+) already has the maximum of (\d+) exam\(s\)`),
    make: ([, day, max]) => ({ key: "exam_load_max", icon: Rows3, label: tr("Exams on {{day}}", { day }), day, values: [{ label: tr("Limit"), value: max }], title: tr("Daily exam limit reached") }),
  },
  {
    re: rx("(.+) is requested at TIME that day"),
    make: ([, course, time]) => ({ key: "course_requested", icon: BookOpen, entity: entity("course", course), label: tr("Requested exam time"), values: at(time), title: tr("Clashes with a requested exam time") }),
  },
  {
    re: rx("(.+) is assigned to TIME that day"),
    make: ([, course, time]) => ({ key: "requested_assignment", icon: CalendarClock, entity: entity("course", course), label: tr("Requested assignment"), values: at(time), title: tr("Clashes with a requested assignment") }),
  },
  {
    re: rx(String.raw`(.+) already has its exam on (.+) from an earlier request`),
    make: ([, course, when]) => ({ key: "course_placed", icon: BookOpen, entity: entity("course", course), label: tr("Already placed"), values: [{ value: tidySpan(when) }], title: tr("Course already has an exam") }),
  },
  {
    re: rx("The joint course exam (.+) is fixed at TIME and cannot be moved"),
    make: ([, course, time]) => ({ key: "joint_course", icon: GraduationCap, entity: entity("course", course), label: tr("Joint course"), locked: true, values: at(time), title: tr("Clashes with a joint course") }),
  },
  {
    re: rx(String.raw`The (.+) exam lasts (\d+) minutes, but (\d+) were requested`),
    make: ([, course, allowed, requested]) => ({ key: "exam_length", icon: Timer, entity: entity("course", course), label: tr("Exam length"), values: [{ label: tr("Exam"), value: `${allowed} min` }, { label: tr("Requested"), value: `${requested} min`, over: true }], title: tr("Requested time doesn't match the exam length") }),
  },
  { re: rx("No exam takes place on (.+)"), make: ([, when]) => ({ key: "no_exam", icon: CalendarX, label: tr("No exam then"), values: [{ value: tidySpan(when) }], title: tr("No exam at that time") }) },
  {
    re: rx(String.raw`(.+) is outside the exam period(?: \((.+) to (.+)\))?`),
    make: ([, day, from, to]) => ({ key: "outside_period", icon: CalendarX, label: tr("Exam period"), values: from ? [{ value: `${from} – ${to}` }] : [], note: tr("{{day}} is outside it", { day }), title: tr("Outside the exam period") }),
  },
  { re: rx("No exams are allowed on (.+)"), make: ([, day]) => ({ key: "date_excluded", icon: CalendarX, label: tr("Excluded date"), values: [{ value: day }], title: tr("Date excluded from exams") }) },
  { re: rx("The exam has no valid start and end dates"), make: () => ({ key: "no_period", icon: CalendarX, label: tr("Exam period"), values: [{ value: tr("Not set") }], title: tr("The exam has no dates") }) },
  { re: rx("Every date of the exam period is excluded"), make: () => ({ key: "all_excluded", icon: CalendarX, label: tr("Exam period"), values: [{ value: tr("Every date excluded") }], title: tr("No date left for exams") }) },
  {
    re: rx(String.raw`The longest exam day only has (\d+) minutes`),
    make: ([, minutes]) => ({ key: "day_short", icon: Hourglass, label: tr("Longest exam day"), values: [{ value: `${minutes} min`, over: true }], title: tr("Exam longer than the day") }),
  },
  { re: rx("No date has a free time long enough for this exam"), make: () => ({ key: "no_time", icon: Hourglass, label: tr("Free time"), values: [{ value: tr("None long enough") }], title: tr("No free time long enough") }) },
  // ── Semester timetable ────────────────────────────────────────────────
  {
    re: rx(String.raw`The school day on (\w+) only runs TIME`),
    make: ([, day, time]) => ({ key: "school_hours", icon: Clock, label: tr("{{day}} school hours", { day }), day, window: toSpan(time), values: at(time), title: tr("Outside school hours") }),
  },
  {
    re: rx(String.raw`(.+) teaches ([\d.]+) hours (on \w+|this week)(?: \(([\d.]+) of them in other timetables and joint courses\))?, more than the maximum of ([\d.]+)`),
    make: ([, who, total, when, busy, max]) => {
      const weekly = when === "this week";
      return {
        key: weekly ? "teacher_weekly" : "teacher_daily",
        icon: User,
        entity: entity("teacher", who),
        label: weekly ? tr("Weekly hours") : tr("Daily hours"),
        values: [
          { label: tr("Limit"), value: hours(max) },
          { label: tr("Assigned"), value: hours(total), over: true },
          busy && { label: tr("Elsewhere"), value: hours(busy) },
        ].filter(Boolean),
        title: weekly ? tr("Weekly workload exceeded") : tr("Teacher workload exceeded"),
      };
    },
  },
  {
    re: rx(String.raw`(.+) has (\d+) requested or joint periods on (\w+), more than the maximum of (\d+)`),
    make: ([, course, count, , max]) => ({
      key: "course_frequency",
      icon: Repeat,
      entity: entity("course", course),
      label: tr("Periods a day"),
      values: [{ label: tr("Limit"), value: max }, { label: tr("Fixed"), value: count, over: true }],
      title: tr("Course daily limit exceeded"),
    }),
  },
  {
    re: rx(String.raw`(\w+) has (\d+) fixed classes \(joint courses and requested lessons\), more than the maximum of (\d+)`),
    make: ([, , total, max]) => ({
      key: "classes_over",
      icon: Rows3,
      label: tr("Classes per day"),
      values: [{ label: tr("Limit"), value: max }, { label: tr("Fixed"), value: total, over: true }],
      title: tr("Too many fixed classes"),
    }),
  },
  {
    re: rx(String.raw`(\w+) only has (\d+) periods, fewer than the minimum of (\d+) classes`),
    make: ([, , available, min]) => ({
      key: "classes_short",
      icon: Rows3,
      label: tr("Classes per day"),
      values: [{ label: tr("Minimum"), value: min }, { label: tr("Periods"), value: available, over: true }],
      title: tr("Not enough periods in the day"),
    }),
  },
  {
    re: rx(String.raw`(\w+) has (\d+) classes, fewer than the minimum of (\d+): no teacher or hall was free for more`),
    make: ([, , total, min]) => ({
      key: "classes_unfilled",
      icon: Rows3,
      label: tr("Classes per day"),
      values: [{ label: tr("Minimum"), value: min }, { label: tr("Scheduled"), value: total, over: true }],
      note: tr("No teacher or hall free for more"),
      title: tr("Too few classes"),
    }),
  },
  {
    re: rx(String.raw`(\w+) already has the maximum of (\S+) (.+)`),
    make: ([, , max, unit]) => ({ key: "day_limit", icon: Rows3, label: sentenceCase(unit), values: [{ label: tr("Limit"), value: max }], title: /free period/i.test(unit) ? tr("Free period limit reached") : tr("Daily limit reached") }),
  },
  {
    re: rx(String.raw`Lessons on (\w+) must be (\d+) minutes long`),
    make: ([, , minutes]) => ({ key: "lesson_length", icon: Timer, label: tr("Lesson length"), values: [{ value: `${minutes} min` }], title: tr("Lessons don't fit the day") }),
  },
  { re: rx("The break is at TIME"), make: ([, time]) => ({ key: "break", icon: Pause, label: tr("Break"), values: at(time), title: tr("Clashes with the break") }) },
  {
    re: rx("A free period is requested at TIME"),
    make: ([, time]) => ({ key: "free_period", icon: Coffee, label: tr("Free period"), values: at(time), title: tr("Clashes with a free period") }),
  },
  {
    re: rx("(.+) is already teaching elsewhere at TIME"),
    make: ([, who, time]) => ({ key: "teacher_busy", icon: User, entity: entity("teacher", who), label: tr("Teaching elsewhere"), values: at(time), title: tr("Teacher double-booked") }),
  },
  {
    re: rx("(.+) prefers not to teach at TIME"),
    make: ([, who, time]) => ({ key: "teacher_unavailable", icon: CalendarX, entity: entity("teacher", who), label: tr("Unavailable"), values: at(time), title: tr("Teacher unavailable") }),
  },
  {
    re: rx("(.+) has asked to teach at TIME"),
    make: ([, who, time]) => ({ key: "teacher_requested", icon: CalendarClock, entity: entity("teacher", who), label: tr("Requested teaching"), values: at(time), title: tr("Clashes with requested teaching") }),
  },
  {
    re: rx("(.+) is already in use at TIME"),
    make: ([, hall, time]) => ({ key: "hall_busy", icon: Building2, entity: entity("hall", hall), label: tr("In use"), values: at(time), title: tr("Hall already in use") }),
  },
  {
    re: rx("(.+) is reserved for another request at TIME"),
    make: ([, hall, time]) => ({ key: "hall_reserved", icon: Building2, entity: entity("hall", hall), label: tr("Reserved"), values: at(time), title: tr("Hall reserved") }),
  },
  {
    re: rx("The joint course (.+) is fixed at TIME and cannot be moved"),
    make: ([, course, time]) => ({ key: "joint_course", icon: GraduationCap, entity: entity("course", course), label: tr("Joint course"), locked: true, values: at(time), title: tr("Clashes with a joint course") }),
  },
  {
    re: rx("(.+) with (.+) in (.+) needs the same teacher or hall at TIME"),
    make: ([, course, , , time]) => ({ key: "requested_lesson", icon: CalendarClock, entity: entity("course", course), label: tr("Requested lesson"), values: at(time), title: tr("Clashes with a requested lesson") }),
  },
  {
    re: rx("(.+) is requested at TIME"),
    make: ([, course, time]) => ({ key: "course_requested", icon: BookOpen, entity: entity("course", course), label: tr("Requested time"), values: at(time), title: tr("Clashes with a requested course time") }),
  },
];

/** A reason as a fact: { key, icon, entity, label, values[], note, title, text }. */
export const factOf = (reason) => {
  for (const { re, make } of FACTS) {
    const match = re.exec(reason ?? "");
    if (match) return { text: reason, values: [], ...make(match) };
  }
  return { key: "other", icon: CircleAlert, label: null, values: [], text: reason, plain: friendly(reason), title: null };
};

// Short titles for a problem by the kind of request that failed, used when its
// cause can't be named in a few words.
const KIND_TITLES = {
  get teacher_requested_time_windows() { return tr("Requested teaching time not honoured"); },
  get requested_free_period() { return tr("Free period can't be kept"); },
  get course_requested_time_slots() { return tr("Requested course time not honoured"); },
  get requested_assignments() { return tr("Requested lesson can't be scheduled"); },
  get hall_requested_time_windows() { return tr("Hall reservation not honoured"); },
  get required_joint_course_periods() { return tr("Joint course doesn't fit"); },
  get teacher_daily_hours() { return tr("Teacher workload exceeded"); },
  get teacher_weekly_hours() { return tr("Weekly workload exceeded"); },
  get course_daily_frequency() { return tr("Course daily limit exceeded"); },
  get schedule_periods_per_day() { return tr("Classes per day out of range"); },
  get schedule_free_periods_per_day() { return tr("Too many free periods"); },
  get break_period() { return tr("Break doesn't fit the school day"); },
  get operational_period() { return tr("School day too short"); },
  get schedule_period_duration_minutes() { return tr("Lessons don't fit the day"); },
  // Exam and resit timetables
  get course_requested_slot() { return tr("Requested exam time not honoured"); },
  get requested_assignment() { return tr("Requested assignment can't be used"); },
  get hall_requested_slot() { return tr("Hall request not honoured"); },
  get invigilator_requested_slot() { return tr("Invigilator request not honoured"); },
  get course_placement() { return tr("Course has no exam time"); },
  get exam_operational_period() { return tr("Exam hours need a change"); },
  get session_duration() { return tr("Exam longer than the day"); },
  get student_daily_load_range() { return tr("Exams per day out of range"); },
};

const entitiesOf = (issue) =>
  (issue.affected ?? [])
    .map((item) => entity(item.type, item.name))
    .filter(Boolean)
    .sort((a, b) => (ENTITY_ORDER[a.type] ?? 3) - (ENTITY_ORDER[b.type] ?? 3));
const sameEntity = (a, b) => a.type === b.type && a.name === b.name;

/**
 * A problem as the drawer shows it, for single and connected problems alike:
 *
 *   heading  — what went wrong, in a few words
 *   causes   — the constraint(s) behind it, stated once, as facts
 *   shared   — entities every affected request has in common, named once
 *   rows     — one per affected request: kind, time, own entities, a tag
 *              saying how it relates to the cause, and its own facts
 *
 * The scheduler's sentences stay available as diagnostics.
 */
export const describeProblem = (problem) => {
  const issues = problem?.issues ?? [];
  const connected = issues.length > 1;
  const conflict = connected ? describeConnected(problem) : null;
  const reasonLists = issues.map((issue) => issue.reasons ?? []);
  const common = (reasonLists[0] ?? []).filter((reason) => reasonLists.every((list) => list.includes(reason)));

  // In a clash each request's reason is the other request; the rows already say that.
  let causes = conflict?.clash ? [] : common.map(factOf);
  if (conflict?.clash && conflict.slot) {
    causes = [{ key: "same_time", icon: Clock, label: issues.length === 2 ? tr("Both requested") : tr("All {{issuesCount}} requested", { issuesCount: issues.length }), values: [{ value: tidySpan(conflict.slot) }] }];
  }
  const window = causes.find((fact) => fact.key === "school_hours")?.window ?? null;
  const causeEntities = causes.map((fact) => fact.entity).filter(Boolean);

  const lists = issues.map(entitiesOf);
  const shared = connected ? (lists[0] ?? []).filter((item) => lists.every((list) => list.some((other) => sameEntity(other, item)))) : [];
  const known = [...shared, ...causeEntities];

  const rows = issues
    .map((issue, index) => {
      const span = toSpan(issue.time);
      const own = conflict?.clash ? [] : (issue.reasons ?? []).filter((reason) => !common.includes(reason)).map(factOf);
      return {
        issue,
        kind: kindOfIssue(issue),
        time: conflict?.clash && conflict.slot ? null : tidySpan(issue.time),
        tag: positionIn(span, window),
        entities: lists[index].filter((item) => !known.some((other) => sameEntity(other, item))),
        locked: issue.can_be_changed === false,
        facts: own,
      };
    })
    // A limit that is itself the problem is fully told by its fact.
    .filter((row) => connected || row.time || row.entities.length || row.facts.length || !causes.length);

  // A cause at exactly the affected request's time needn't repeat it: the row shows it.
  const times = new Set(rows.map((row) => row.time).filter(Boolean));
  if (times.size === 1 && rows.every((row) => row.time)) {
    causes = causes.map((fact) =>
      fact.values.length === 1 && !fact.values[0].label && times.has(fact.values[0].value) && fact.key !== "school_hours"
        ? { ...fact, values: [] }
        : fact,
    );
  }

  const titles = [...new Set(causes.map((fact) => fact.title).filter(Boolean))];
  const type = issues[0]?.type;
  let heading;
  if (conflict) heading = conflict.cause?.kind === "school_hours" || conflict.clash ? conflict.heading : titles.length === 1 ? titles[0] : conflict.heading;
  else heading = titles.length === 1 ? titles[0] : KIND_TITLES[baseType(type)] ?? problem?.title;

  return { heading: heading ?? problem?.title, causes, shared, rows, conflict };
};

/* ------------------------------------------------------------------ */
/* Connected problems                                                  */
/* ------------------------------------------------------------------ */

// What a clash is about, by the kind of request involved. When every request
// is of one group the heading names it; mixed requests are scheduling requests.
// Causes that hold every request up on their own: requests that share one aren't competing.
const SHARED_NOT_CLASH = new Set(["no_exam", "outside_period", "date_excluded", "all_excluded", "no_period"]);

const CONFLICT_BY_GROUP = {
  get teacher() { return tr("Teacher availability conflict"); },
  get room() { return tr("Room allocation conflict"); },
  get course() { return tr("Overlapping course assignments"); },
  get limit() { return tr("Conflicting daily limits"); },
  get schedule() { return tr("Conflicting school hours"); },
  get invigilator() { return tr("Invigilator availability conflict"); },
};

const joinLabels = (labels) =>
  labels.length < 2
    ? labels[0] ?? ""
    : `${labels.slice(0, -1).join(", ")} and ${lower(labels[labels.length - 1])}`;

/**
 * One explanation for a group of connected issues. When every request has a
 * time and they all overlap, the group is a clash between those requests;
 * otherwise the issues share an obstacle and keep their own reasons.
 *
 *   heading  — what kind of conflict it is ("Conflicting scheduling requests")
 *   subject  — which requests ("Teaching time and free period")
 *   slot     — the time they share, when they share one exactly ("13:00–14:00")
 *   sentence — the consequence, without repeating the slot
 */
export const describeConnected = (problem) => {
  const issues = problem?.issues ?? [];
  const spans = issues.map((issue) => toSpan(issue.time));
  const timed = spans.length > 1 && spans.every(Boolean);
  const overlap = timed && Math.max(...spans.map((s) => s.start)) < Math.min(...spans.map((s) => s.end));
  const sameTime = overlap && issues.every((issue) => issue.time === issues[0].time);
  const kinds = issues.map(kindOfIssue);
  const labels = [...new Set(kinds.map((kind, index) => kind?.label ?? issues[index].title))];
  const count = issues.length;

  // A shared obstacle explains the group better than any overlap between the
  // requests: two locked sessions both outside school hours are not a clash,
  // nor are a hall and an invigilator requested when no exam takes place.
  const cause = sharedCause(problem);
  const notAClash = cause?.reasons?.length > 0 && cause.reasons.every((reason) => SHARED_NOT_CLASH.has(factOf(reason).key));
  if (cause && (cause.kind === "school_hours" || !overlap || notAClash)) {
    return { clash: false, heading: cause.heading, subject: null, slot: null, sentence: cause.sentence, cause };
  }

  if (!overlap) {
    return {
      clash: false,
      heading: problem?.title,
      subject: null,
      slot: null,
      sentence: tr("They are held up by the same thing, so they are fixed together."),
    };
  }

  const groups = new Set(kinds.map((kind) => kind?.group ?? "other"));
  const only = groups.size === 1 ? [...groups][0] : null;
  const outcome = count === 2 ? "only one can be kept" : "not all of them can be kept";
  return {
    clash: true,
    heading: CONFLICT_BY_GROUP[only] ?? tr("Conflicting scheduling requests"),
    subject: labels.length === count ? joinLabels(labels) : `${count} requests`,
    slot: sameTime ? issues[0].time : null,
    sentence: sameTime
      ? `${count === 2 ? "Both" : `All ${count}`} requests ask for the same time, so ${outcome}.`
      : `${count === 2 ? "Both" : `All ${count}`} requests overlap, so ${outcome}.`,
  };
};

/* ------------------------------------------------------------------ */
/* Solutions                                                           */
/* ------------------------------------------------------------------ */

const KEEP = /^Keep (the .+?)(?: as it is and adjust the rest| and change what is in the way)$/;
const SHARED = /^Fix the shared cause/;
const CHANGE = /^Change (the .+)$/;

const byField = (step) => Object.fromEntries((step?.changes ?? []).map((change) => [change.field, change]));

/** One step in a few words, from its action and changed values. */
export const shortStep = (step) => {
  const kind = kindFromText(step?.text);
  const noun = kind ? lower(kind.label) : null;
  const who = entityIn(step?.text);
  const target = noun ? `${noun}${who ? ` for ${who}` : ""}` : null;
  const change = byField(step);

  switch (step?.action) {
    case "move": {
      // Semester moves change the day, exam moves the date.
      const to = [(change.day ?? change.date)?.to, change.time?.to && tidySpan(change.time.to)].filter(Boolean).join(" ");
      if (target && to) return `Move ${target} to ${to}`;
      break;
    }
    case "remove":
      if (target) return `Drop the ${target}`;
      break;
    case "replace": {
      const swap = change.teacher_id ?? change.invigilator_id ?? change.hall_id;
      if (swap) return `${change.teacher_id ? tr("Teacher") : change.invigilator_id ? tr("Invigilator") : tr("Hall")} ${swap.to} instead of ${swap.from}`;
      break;
    }
    case "relax":
      if (change.max) return `Raise the ${noun ?? "limit"}${who ? ` for ${who}` : ""} to ${change.max.to}`;
      break;
    case "modify":
      if (change.duration_minutes) return `Use ${change.duration_minutes.to} lessons`;
      break;
    default:
      break;
  }
  return friendly(step?.text);
};

const VERB = { get move() { return tr("Move"); }, get remove() { return tr("Drop"); }, get modify() { return tr("Change"); } };

// The remedies' step labels, said in a few words. Unknown labels return null.
const STEP_PHRASES = [
  [rx(String.raw`Allow up to ([\d.]+) teaching hours a (day|week) for (.+) \(the maximum is ([\d.]+)\)`), ([, n, per, who]) => tr("Raise {{who}}'s {{value}} limit to {{n}}h", { who, value: per === "day" ? tr("daily") : tr("weekly"), n }), "Allow more teaching hours"],
  [rx(String.raw`Allow up to (\d+) periods a day of (.+) \(the maximum is (\d+)\)`), ([, n, course]) => tr("Allow {{course}} {{n}} periods a day", { course, n }), "Allow more periods"],
  [rx(String.raw`Allow up to (\d+) classes on (\w+) \(the maximum is (\d+)\)`), ([, n, day]) => tr("Allow {{n}} classes on {{day}}", { n, day }), "Allow more classes"],
  [rx(String.raw`Allow as few as (\d+) classes on (\w+) \(the minimum is (\d+)\)`), ([, n, day]) => tr("Lower {{day}}'s minimum to {{n}} classes", { day, n }), "Allow fewer classes"],
  [rx(String.raw`Allow up to (\S+) (.+?)(?: on (\w+))? \(currently (\S+)\)`), ([, n, unit, day]) => `Allow ${n} ${unit}${day ? ` on ${day}` : ""}`, "Raise the limit"],
  [rx(String.raw`Allow (.+) to teach outside their preferred hours on (\w+) TIME`), ([, who, day, time]) => tr("{{who}} may teach {{day}} {{tidySpan}}", { who, day, tidySpan: tidySpan(time) }), "Allow outside preferred hours"],
  [rx(String.raw`Make lessons on (\w+) (\d+) minutes long instead of (\d+).*`), ([, day, n]) => tr("Make {{day}}'s lessons {{n}} min", { day, n }), "Shorten lessons"],
  [rx(String.raw`Use (teacher|hall) (.+) instead for this class on .+`), ([, , name]) => tr("Use {{name}} instead", { name }), null],
  [rx(String.raw`Move the break on (\w+) to TIME`), ([, day, time]) => tr("Move {{day}}'s break to {{tidySpan}}", { day, tidySpan: tidySpan(time) }), "Move the break"],
  [rx(String.raw`Have no break on (\w+)`), ([, day]) => tr("No break on {{day}}", { day }), "Remove the break"],
  // Exam and resit timetables
  [rx(String.raw`Hold the (.+) exam on (.+) TIME`), ([, course, , time]) => tr("{{course}} exam at {{time}}", { course, time: tidySpan(time) }), "Hold an exam then"],
  [rx(String.raw`Add more dates to the exam period.*`), () => tr("Change the exam's end date, then generate again"), "Add more exam dates"],
  [rx(String.raw`Move the joint course exam (.+?)(?: \(TIME\))? to another time in the joint course schedule.*`), ([, course]) => tr("{{course}}, in the joint course schedule", { course }), "Move the joint course"],
  [rx(String.raw`Assign at least (\d+) more invigilator\(s\) to this exam who do not teach (.+)`), ([, n, course]) => tr("{{n}} more who don't teach {{course}}", { n, course }), "Add invigilators"],
  [rx(String.raw`Assign an invigilator to this exam who does not teach (.+)`), ([, course]) => tr("One who doesn't teach {{course}}", { course }), "Add an invigilator"],
  [rx(String.raw`Give more halls the exam hall type, or raise hall capacity, so (\d+) candidates can sit at once`), ([, n]) => tr("Seats for {{n}} candidates at once", { n }), "Add hall seats"],
  [rx(String.raw`Move the other exam these candidates sit.*`), () => tr("Or add dates to the exam period"), "Move the other exam"],
  [rx(String.raw`Open every exam day from (.+) \(it is (.+) now\)`), ([, to, from]) => tr("Every exam day: {{from}} → {{to}}", { from: tidySpan(from), to: tidySpan(to) }), "Extend the exam hours"],
  [rx(String.raw`Open (.+) for exams from (.+) \(it is (.+) now\)`), ([, day, to, from]) => tr("{{day}} only: {{from}} → {{to}}", { day, from: tidySpan(from), to: tidySpan(to) }), "Extend one day's exam hours"],
  [rx(String.raw`Allow exams on (.+) \(it is excluded now\)`), ([, day]) => tr("Allow exams on {{day}}", { day }), "Allow the excluded date"],
  [rx("Allow exams on the excluded dates of the exam period"), () => tr("Allow exams on the excluded dates"), "Allow the excluded dates"],
  [rx(String.raw`Use the normal exam hours on (.+)`), ([, day]) => tr("Normal exam hours on {{day}}", { day }), "Use the normal exam hours"],
  [rx(String.raw`Make the (.+) exam last (\d+) minutes \(it is (\d+) now\)`), ([, course, n, from]) => tr("{{course}}: {{from}} → {{n}} min", { course, from, n }), "Change the exam length"],
  [rx(String.raw`Use one invigilator per (\d+) candidates \(it is one per (\d+) now\)`), ([, n, from]) => tr("One invigilator per {{n}} candidates (now {{from}})", { n, from }), "Need fewer invigilators"],
  [rx(String.raw`Add (.+) to the assignment so every candidate has a seat`), ([, halls]) => tr("Add {{halls}}", { halls }), "Add halls"],
  [rx(String.raw`Change the requested time to TIME to match the (\d+)-minute exam`), ([, time, n]) => tr("Request {{time}} ({{n}} min)", { time: tidySpan(time), n }), "Fit the requested time"],
  [rx(String.raw`Use (?:hall|invigilator) (.+?)(?: instead of (.+))?`), ([, name, from]) => (from ? tr("{{name}} instead of {{from}}", { name, from }) : tr("Use {{name}}", { name })), null],
];
const phraseOf = (step) => {
  for (const [re, say, decision] of STEP_PHRASES) {
    const match = re.exec(step?.text ?? "");
    if (match) return { text: say(match), decision };
  }
  return null;
};
const phraseStep = (step) => phraseOf(step)?.text ?? null;

const sessionsWord = (count) => (count === 2 ? "both sessions" : tr("all {{count}} sessions", { count }));

/**
 * An option that changes the school hours behind a shared cause, worded by
 * what it achieves ("Accommodate morning session") and how ("Extend Tuesday's
 * opening time to 08:00"). Its single change is relabelled to the constraint
 * it edits ("Tuesday school hours"). Anything else returns null.
 */
const wordHoursOption = (option, cause) => {
  const steps = option?.steps ?? [];
  const step = steps[0];
  const change = byField(step).time;
  if (steps.length !== 1 || step.action !== "modify" || !change || !/school day/i.test(step.text ?? "")) return null;
  const from = toSpan(change.from) ?? cause.window;
  const to = toSpan(change.to);
  if (!from || !to) return null;

  const total = cause.sessions.length;
  const ids = option.fixes?.issue_ids ?? [];
  const covered = cause.sessions.filter((session) => ids.includes(session.issue.id));
  let decision;
  const only = cause.sessions[0];
  if (total === 1) decision = only.kind ? tr("Fit the {{lower}}", { lower: lower(only.kind.label) }) : tr("Fit the request");
  else if (option.fixes?.all || covered.length === total) decision = `Accommodate ${sessionsWord(total)}`;
  else if (covered.length === 1) {
    const [session] = covered;
    // "morning session" only names it when no other session shares the part of the day.
    const unique = session.part && cause.sessions.filter((other) => other.part === session.part).length === 1;
    decision = `Accommodate ${unique ? `${session.part} session` : `the ${session.time} session`}`;
  } else decision = tr("Accommodate {{coveredCount}} of {{total}} sessions", { coveredCount: covered.length, total });

  const day = possessive(cause.day);
  const earlier = to.start < from.start;
  const later = to.end > from.end;
  const consequence =
    earlier && later
      ? tr("Extend {{day}} school hours to {{formatSpan}}", { day, formatSpan: formatSpan(to) })
      : earlier
        ? tr("Extend {{day}} opening time to {{pad}}", { day, pad: pad(to.start) })
        : later
          ? tr("Extend {{day}} closing time to {{pad}}", { day, pad: pad(to.end) })
          : tr("Change {{day}} school hours to {{formatSpan}}", { day, formatSpan: formatSpan(to) });

  return {
    decision,
    consequence,
    // The step's own sentence restates the consequence; keep only the exact values.
    steps: [{ ...step, text: null, changes: [{ ...change, label: cause.constraintLabel ?? change.label, from: formatSpan(from), to: formatSpan(to) }] }],
  };
};

/**
 * A short, outcome-first wording for an option:
 *   decision — what the user chooses to keep or do ("Keep teaching time")
 *   consequence — what the scheduler then changes ("Move free period to 11:00–12:00")
 * Unknown titles keep the API's own wording as the decision.
 */
export const wordOption = (option, cause = null) => {
  if (cause?.kind === "school_hours") {
    const worded = wordHoursOption(option, cause);
    if (worded) return worded;
  }
  const title = option?.title ?? "";
  const steps = option?.steps ?? [];
  const consequence = steps.length ? steps.map(shortStep).join("; ") : option?.summary ?? "";

  const keep = KEEP.exec(title);
  if (keep) {
    const kind = kindFromText(keep[1]);
    return { decision: kind ? `Keep ${lower(kind.label)}` : title, consequence };
  }
  if (SHARED.test(title)) return { decision: tr("Fix the shared cause"), consequence };
  const change = CHANGE.exec(title);
  if (change) {
    const kind = kindFromText(change[1]);
    return { decision: kind ? `Change ${lower(kind.label)}` : title, consequence };
  }

  // A single adjustment: name the move, and keep the API's full sentence
  // (it says whose request and where) as the consequence.
  const step = steps[0];
  const kind = kindFromText(step?.text);
  const swap = byField(step);
  let decision = null;
  const phrase = steps.length === 1 ? phraseOf(step) : null;
  if (phrase?.decision) decision = phrase.decision;
  else if (steps.length === 1 && step) {
    if (step.action === "replace") decision = swap.teacher_id ? tr("Use another teacher") : swap.invigilator_id ? tr("Use another invigilator") : swap.hall_id || swap.hall_ids ? tr("Use another hall") : null;
    else if (step.action === "relax") decision = swap.allow_outside_preference ? tr("Allow outside preferred hours") : tr("Raise the limit");
    else if (VERB[step.action] && kind) decision = `${VERB[step.action]} ${lower(kind.label)}`;
  }
  // A single move reads best as the change itself: "11:00–12:00 → 14:00–15:00",
  // or for an exam moved to another date "Monday 11 January → Tuesday 12 January".
  const moved = steps.length === 1 && step.action === "move" && kind && swap.time?.from && swap.time?.to;
  const movedDate = steps.length === 1 && step.action === "move" && kind && !moved && swap.date?.from && swap.date?.to;
  let sentence =
    phrase?.text ??
    (moved ? [(swap.day ?? swap.date)?.to && `${(swap.day ?? swap.date).to},`, `${tidySpan(swap.time.from)} → ${tidySpan(swap.time.to)}`].filter(Boolean).join(" ") : null) ??
    (movedDate ? `${swap.date.from} → ${swap.date.to}` : null) ??
    friendly(option?.summary || title);
  // "Remove free period on Tuesday 13:00–14:00" only restates "Drop free period"
  // inside a problem that already names the day and time.
  if (decision && step?.action === "remove" && /^remove [^(]*? on \w+ \d{1,2}:\d{2}\D+\d{1,2}:\d{2}$/i.test(sentence)) sentence = "";
  return decision
    ? { decision, consequence: sentence }
    : { decision: friendly(title), consequence: sentence === friendly(title) ? "" : sentence };
};

/** "Resolves both", "Resolves all 3", "Resolves 1 of 2"; nothing when it resolves the only issue. */
export const fixesText = (fixes) => {
  if (!fixes) return null;
  if (fixes.all) return fixes.of > 2 ? tr("Resolves all {{of}}", { of: fixes.of }) : fixes.of === 2 ? tr("Resolves both") : null;
  return `Resolves ${fixes.count} of ${fixes.of}`;
};

/**
 * Options grouped by decision, in ranked order, but only when they hold
 * genuinely different strategies: at least two decisions, one with several
 * variants. When every option shares one decision a heading would say nothing
 * the options don't, so they stay a flat list, each led by what it changes
 * (`byConsequence`). `cause` is a connected problem's shared cause, if any.
 */
export const groupOptions = (options = [], cause = null) => {
  const worded = options.map((option) => ({ option, ...wordOption(option, cause) }));
  const groups = [];
  worded.forEach((entry) => {
    const group = groups.find((g) => g.decision === entry.decision);
    if (group) group.entries.push(entry);
    else groups.push({ decision: entry.decision, entries: [entry] });
  });
  if (groups.length === 1 && worded.length > 1) {
    return { grouped: false, byConsequence: true, groups: [{ decision: null, entries: worded }] };
  }
  const grouped = groups.some((group) => group.entries.length > 1);
  return grouped
    ? { grouped, byConsequence: false, groups }
    : { grouped, byConsequence: false, groups: [{ decision: null, entries: worded }] };
};

/* ------------------------------------------------------------------ */
/* Search                                                              */
/* ------------------------------------------------------------------ */

// Everything a problem says about itself: its titles and description, the
// kinds of request involved, each issue's reasons, time and the teachers,
// invigilators, courses and halls it affects. Solutions are left out on purpose, so a
// search for a teacher finds their problems, not every swap proposing them.
const problemText = (problem) => {
  const issues = problem?.issues ?? [];
  const conflict = issues.length > 1 ? describeConnected(problem) : null;
  return [
    problem?.title,
    problem?.description,
    problem?.day_label,
    conflict?.heading,
    conflict?.subject,
    conflict?.cause?.constraint,
    describeProblem(problem).heading,
    ...issues.flatMap((issue) => [
      issue.title,
      friendly(issue.title),
      kindOfIssue(issue)?.label,
      issue.time,
      ...(issue.reasons ?? []),
      ...(issue.affected ?? []).flatMap((item) => [item.name, item.code]),
    ]),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
};

/** Whether a problem matches every word of the query ("ndi tuesday"). */
export const matchesQuery = (problem, query) => {
  const words = (query ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const text = problemText(problem);
  return words.every((word) => text.includes(word));
};
