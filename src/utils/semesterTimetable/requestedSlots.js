import { isCompleteTime, isValidRange } from "./timeUtils";
import { tr } from "../../i18n/T";

/**
 * Request-based soft constraints. Each one asks the generator to place a
 * subject (teacher, hall, course, or a full assignment) at specific times.
 * They share the same wizard steps; this config is all that differs.
 *
 * `fields`      the ids a request needs, in the order they are picked
 * `suggest`     how suggested times are found:
 *                 "recommended" -> /recommended-slots (needs teacher or course)
 *                 "periods"     -> /generate-slots (period grid for the day)
 */
export const REQUEST_CONSTRAINTS = {
  teacher_requested_time_windows: {
    key: "teacher_requested_time_windows",
    stepPrefix: "TEACHER_REQUESTED_SLOT",
    fields: ["teacher_id"],
    // A Teachers step picks who the windows are for; requests offer only them.
    pickTeachers: true,
    suggest: "recommended",
    noun: { one: "time window", many: "time windows" },
    get title() { return tr("When should teachers teach?"); },
    get description() { return tr("Ask the generator to schedule specific teachers inside time windows that suit them, such as mornings only or a fixed afternoon."); },
    points: [
      "Each request names a teacher, a day and a time window.",
      "The generator prefers placing that teacher's lessons inside the window.",
      "This is a soft constraint: it is relaxed only when no valid timetable exists otherwise.",
    ],
    get configureHint() { return tr("Pick a teacher to see the times they are free."); },
  },
  hall_requested_time_windows: {
    key: "hall_requested_time_windows",
    stepPrefix: "HALL_REQUESTED_SLOT",
    fields: ["hall_id"],
    // A Halls step picks which halls get windows; requests offer only them.
    pickHalls: true,
    suggest: "recommended",
    noun: { one: "time window", many: "time windows" },
    get title() { return tr("When should halls be used?"); },
    get description() { return tr("Reserve halls for specific time windows, for example a laboratory that is only available in the afternoon."); },
    points: [
      "Each request names a hall, a day and a period.",
      "The lesson in that period is taught in the hall.",
      "Only periods where the hall and a teacher of the class are free are offered.",
    ],
    get configureHint() { return tr("Pick a period for each hall."); },
  },
  course_requested_time_slots: {
    key: "course_requested_time_slots",
    stepPrefix: "COURSE_REQUESTED_SLOT",
    fields: ["course_id"],
    // A Courses step picks which courses get slots; requests offer only them.
    pickCourses: true,
    suggest: "recommended",
    noun: { one: "time slot", many: "time slots" },
    get title() { return tr("When should courses run?"); },
    get description() { return tr("Ask the generator to schedule specific courses at preferred times, such as practical courses in the morning."); },
    points: [
      "Each request names a course, a day and a time slot.",
      "Suggestions only show times when at least one teacher of the course is free.",
      "This is a soft constraint: it is relaxed only when no valid timetable exists otherwise.",
    ],
    get configureHint() { return tr("Pick a course to see the times its teachers are free."); },
  },
  requested_assignments: {
    key: "requested_assignments",
    stepPrefix: "REQUESTED_ASSIGNMENT",
    fields: ["course_id", "teacher_id", "hall_id"],
    suggest: "recommended",
    noun: { one: "assignment", many: "assignments" },
    get title() { return tr("Place specific lessons yourself"); },
    get description() { return tr("Request an exact lesson: a course, taught by a chosen teacher, in a chosen hall, at a chosen time."); },
    points: [
      "Each request fixes the course, teacher, hall, day and period together.",
      "Only lessons whose teacher and hall are both free, in a period the class has free, are offered.",
      "The class has one lesson per period, so picking a lesson closes the period's other lessons.",
    ],
    get configureHint() { return tr("Pick a lesson for any period you want to fix."); },
  },
};

export const FIELD_LABELS = {
  get teacher_id() { return tr("Teacher"); },
  get hall_id() { return tr("Hall"); },
  get course_id() { return tr("Course"); },
};

/** Older persisted state stored times as { value, isValid }. */
export const timeOf = (value) =>
  value && typeof value === "object" ? value.value : value;

export const requestEntryOf = (softConstraints, key) =>
  softConstraints?.[key] ?? { days: [], slots: [] };

export const requestsForDay = (entry, day) =>
  entry.slots.find((item) => item.day === day)?.slots ?? [];

export const allRequests = (entry) =>
  entry.slots.flatMap((item) =>
    (item.slots ?? []).map((request) => ({ ...request, day: item.day })),
  );

export const isRequestComplete = (request, config) =>
  config.fields.every((field) => Boolean(request[field])) &&
  isValidRange(timeOf(request.start_time), timeOf(request.end_time));

/** Requests in the shape the generation API validates. */
export const buildRequestPayload = (softConstraints, config) =>
  allRequests(requestEntryOf(softConstraints, config.key))
    .filter((request) => isRequestComplete(request, config))
    .map((request) => ({
      ...Object.fromEntries(
        config.fields.map((field) => [field, request[field]]),
      ),
      day: request.day,
      start_time: timeOf(request.start_time),
      end_time: timeOf(request.end_time),
    }));

/** Opening and closing time for a day, honouring operational exceptions. */
export const operatingWindowFor = (operationalPeriod, day) => {
  const exception = operationalPeriod?.day_exceptions?.find(
    (item) => item.day === day,
  );
  const source = exception ?? operationalPeriod;
  const start = source?.start_time?.value;
  const end = source?.end_time?.value;
  return isCompleteTime(start) &&
    isCompleteTime(end) &&
    isValidRange(start, end)
    ? { start_time: start, end_time: end }
    : null;
};

/** Period length for a day: the custom day duration, else the default. */
export const periodMinutesFor = (periodDuration, day) => {
  const custom = periodDuration?.day_exceptions?.find(
    (item) => item.day === day,
  );
  const minutes = custom?.duration_minutes;
  return (
    (typeof minutes === "object" ? minutes?.value : minutes) ??
    periodDuration?.duration_minutes ??
    null
  );
};
