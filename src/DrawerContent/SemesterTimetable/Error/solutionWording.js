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

/**
 * A short, outcome-first wording for an option:
 *   decision — what the user chooses to keep or do ("Keep teaching time")
 *   consequence — what the scheduler then changes ("Move free period to 11:00–12:00")
 * Unknown titles keep the API's own wording as the decision.
 */
export const wordOption = (option) => {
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

/** "Fixes both", "Fixes all 3", "Fixes 1 of 2"; nothing when it fixes the only issue. */
export const fixesText = (fixes) => {
  if (!fixes) return null;
  if (fixes.all) return fixes.of > 2 ? `Fixes all ${fixes.of}` : fixes.of === 2 ? "Fixes both" : null;
  return `Fixes ${fixes.count} of ${fixes.of}`;
};

/**
 * Options grouped by decision, in ranked order, but only when at least one
 * decision has several variants; otherwise a single unnamed group.
 */
export const groupOptions = (options = []) => {
  const worded = options.map((option) => ({ option, ...wordOption(option) }));
  const groups = [];
  worded.forEach((entry) => {
    const group = groups.find((g) => g.decision === entry.decision);
    if (group) group.entries.push(entry);
    else groups.push({ decision: entry.decision, entries: [entry] });
  });
  const grouped = groups.some((group) => group.entries.length > 1);
  return grouped ? { grouped, groups } : { grouped, groups: [{ decision: null, entries: worded }] };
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
