import {
  BookOpen,
  Building2,
  CalendarClock,
  Clock,
  Coffee,
  GraduationCap,
  Hourglass,
  Pause,
  Repeat,
  Rows3,
  Timer,
  Users,
} from "lucide-react";

// Short wording for the review drawer, derived only from fields the solutions
// API already returns. Anything it does not recognise falls back to the API's
// own text, so nothing is lost when wording changes on the server.
//
// Each kind is matched by an issue's `type` (its constraint key) or by the
// definition name the API writes into titles and step labels, e.g.
// "Keep the teacher requested slot (Emmanuel Ndi) as it is and adjust the rest".
const KINDS = [
  { key: "teacher_requested_time_windows", group: "teacher", name: "teacher requested slot", label: "Teaching time", icon: GraduationCap },
  { key: "requested_free_period", group: "free", name: "requested free period", label: "Free period", icon: Coffee },
  { key: "course_requested_time_slots", group: "course", name: "course requested slot", label: "Course time", icon: BookOpen },
  { key: "requested_assignments", group: "course", name: "requested assignment", label: "Requested lesson", icon: CalendarClock },
  { key: "hall_requested_time_windows", group: "room", name: "hall requested slot", label: "Hall time", icon: Building2 },
  { key: "required_joint_course_periods", group: "course", name: "joint course", label: "Joint course", icon: Users },
  { key: "teacher_daily_hours", group: "teacher", name: "teacher daily hours", label: "Daily teaching limit", icon: Hourglass },
  { key: "teacher_weekly_hours", group: "teacher", name: "teacher weekly hours", label: "Weekly teaching limit", icon: Hourglass },
  { key: "course_daily_frequency", group: "limit", name: "course daily frequency", label: "Daily course limit", icon: Repeat },
  { key: "schedule_periods_per_day", group: "limit", name: "classes per day", label: "Classes per day", icon: Rows3 },
  { key: "schedule_free_periods_per_day", group: "limit", name: "daily free period limit", label: "Free period limit", icon: Rows3 },
  { key: "break_period", group: "schedule", name: "break period", label: "Break", icon: Pause },
  { key: "operational_period", group: "schedule", name: "operational period", label: "School hours", icon: Clock },
  { key: "schedule_period_duration_minutes", group: "schedule", name: "period duration", label: "Lesson length", icon: Timer },
  { key: null, group: "teacher", name: "teacher outside preferred hours", label: "Preferred hours", icon: Clock },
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

export const kindOfIssue = (issue) =>
  KINDS.find((kind) => kind.key && kind.key === issue?.type) ?? kindFromText(issue?.title);

// "the teacher requested slot (Emmanuel Ndi) on Tuesday" → "Emmanuel Ndi"
const entityIn = (text) => /\(([^)]+)\)/.exec(text ?? "")?.[1] ?? null;

const SPAN = /(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/;
const toSpan = (time) => {
  const match = SPAN.exec(time ?? "");
  if (!match) return null;
  return { start: +match[1] * 60 + +match[2], end: +match[3] * 60 + +match[4] };
};

const pad = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
/** "08:00–15:00", whatever spacing the API used. */
export const formatSpan = (span) => (span ? `${pad(span.start)}–${pad(span.end)}` : null);
const tidySpan = (time) => formatSpan(toSpan(time)) ?? time;

const NUMBER_WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const countWord = (count) => NUMBER_WORDS[count] ?? String(count);
const possessive = (day) => (day ? `${day}'s` : "the");

// The obstacle definitions' reason() for school hours:
// "The school day on Tuesday only runs 10:00 – 14:00".
const SCHOOL_DAY = /^The school day on (\w+) only runs (\d{1,2}:\d{2}\s*[–-]\s*\d{1,2}:\d{2})$/;

/** Where a session sits against the school day, in the words of a timetabler. */
const positionIn = (span, window) => {
  if (!span || !window) return null;
  if (span.end <= window.start) return "Before opening";
  if (span.start >= window.end) return "After closing";
  if (span.start < window.start && span.end > window.end) return "Longer than the school day";
  if (span.start < window.start) return "Starts before opening";
  if (span.end > window.end) return "Runs past closing";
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
  if (issues.length < 2) return null;
  const common = (issues[0].reasons ?? []).filter((reason) => issues.every((issue) => issue.reasons?.includes(reason)));
  if (!common.length) return null;

  const hours = common.map((reason) => SCHOOL_DAY.exec(reason)).find(Boolean);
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
    const noun = `${courses ? "course " : ""}session${count === 1 ? "" : "s"}`;
    return {
      kind: "school_hours",
      day,
      window,
      reasons: common,
      heading: "School hours conflict with scheduled sessions",
      sentence: `${countWord(count)} ${locked ? "locked " : ""}${noun} ${count === 1 ? "falls" : "fall"} outside ${possessive(day)} configured school hours.`,
      constraint: `${day ? `${day} school hours` : "School hours"}: ${formatSpan(window)}`,
      constraintLabel: day ? `${day} school hours` : "School hours",
      sessions,
    };
  }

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
/* Connected problems                                                  */
/* ------------------------------------------------------------------ */

// What a clash is about, by the kind of request involved. When every request
// is of one group the heading names it; mixed requests are scheduling requests.
const CONFLICT_BY_GROUP = {
  teacher: "Teacher availability conflict",
  room: "Room allocation conflict",
  course: "Overlapping course assignments",
  limit: "Conflicting daily limits",
  schedule: "Conflicting school hours",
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
  // requests: two locked sessions both outside school hours are not a clash.
  const cause = sharedCause(problem);
  if (cause && (cause.kind === "school_hours" || !overlap)) {
    return { clash: false, heading: cause.heading, subject: null, slot: null, sentence: cause.sentence, cause };
  }

  if (!overlap) {
    return {
      clash: false,
      heading: problem?.title,
      subject: null,
      slot: null,
      sentence: "They are held up by the same thing, so they are fixed together.",
    };
  }

  const groups = new Set(kinds.map((kind) => kind?.group ?? "other"));
  const only = groups.size === 1 ? [...groups][0] : null;
  const outcome = count === 2 ? "only one can be kept" : "not all of them can be kept";
  return {
    clash: true,
    heading: CONFLICT_BY_GROUP[only] ?? "Conflicting scheduling requests",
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
      const to = [change.day?.to, change.time?.to].filter(Boolean).join(" ");
      if (target && to) return `Move ${target} to ${to}`;
      break;
    }
    case "remove":
      if (target) return `Drop the ${target}`;
      break;
    case "replace": {
      const swap = change.teacher_id ?? change.hall_id;
      if (swap) return `${change.teacher_id ? "Teacher" : "Hall"} ${swap.to} instead of ${swap.from}`;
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

const VERB = { move: "Move", remove: "Drop", modify: "Change" };

const sessionsWord = (count) => (count === 1 ? "the session" : count === 2 ? "both sessions" : `all ${count} sessions`);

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
  if (option.fixes?.all || covered.length === total) decision = `Accommodate ${sessionsWord(total)}`;
  else if (covered.length === 1) {
    const [session] = covered;
    // "morning session" only names it when no other session shares the part of the day.
    const unique = session.part && cause.sessions.filter((other) => other.part === session.part).length === 1;
    decision = `Accommodate ${unique ? `${session.part} session` : `the ${session.time} session`}`;
  } else decision = `Accommodate ${covered.length} of ${total} sessions`;

  const day = possessive(cause.day);
  const earlier = to.start < from.start;
  const later = to.end > from.end;
  const consequence =
    earlier && later
      ? `Extend ${day} school hours to ${formatSpan(to)}`
      : earlier
        ? `Extend ${day} opening time to ${pad(to.start)}`
        : later
          ? `Extend ${day} closing time to ${pad(to.end)}`
          : `Change ${day} school hours to ${formatSpan(to)}`;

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
  if (SHARED.test(title)) return { decision: "Fix the shared cause", consequence };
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
  if (steps.length === 1 && step) {
    if (step.action === "replace") decision = swap.teacher_id ? "Swap the teacher" : swap.hall_id ? "Swap the hall" : null;
    else if (step.action === "relax") decision = swap.allow_outside_preference ? "Allow outside preferred hours" : "Raise the limit";
    else if (VERB[step.action] && kind) decision = `${VERB[step.action]} ${lower(kind.label)}`;
  }
  let sentence = friendly(option?.summary || title);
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
  if (fixes.all) return fixes.of > 2 ? `Resolves all ${fixes.of}` : fixes.of === 2 ? "Resolves both" : null;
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
// courses and halls it affects. Solutions are left out on purpose, so a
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
