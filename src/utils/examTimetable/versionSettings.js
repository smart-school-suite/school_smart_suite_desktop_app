import { defaultConstraints } from "../../Slices/ExamTimetable/examTimetableSlice";

// The constraints a user can set and clear (joint courses are read only).
export const CLEARABLE = [
  "operational_period",
  "session_duration",
  "student_daily_load_range",
  "candidates_per_invigilator",
  "course_requested_slot",
  "requested_assignment",
  "hall_requested_slot",
  "invigilator_requested_slot",
];

/**
 * Whether a constraint is set: a request list with entries, the exams-per-day
 * limit turned on, a ratio, or the exam hours and exam length changed from
 * their defaults, the school's Exam Timetable Settings (they always apply, so
 * clearing them restores the default).
 */
export const isConfigured = (constraints, key, defaults) => {
  const value = constraints?.[key];
  if (Array.isArray(value)) return value.length > 0;
  if (key === "student_daily_load_range") return Boolean(value?.enabled);
  if (key === "candidates_per_invigilator") return Number(value) > 0;
  if (key === "operational_period" || key === "session_duration") {
    const base = defaultConstraints(defaults ?? undefined)[key];
    return Object.keys(base).some((field) => JSON.stringify(value?.[field] ?? null) !== JSON.stringify(base[field]));
  }
  return false;
};

export const configuredKeys = (constraints, defaults) => CLEARABLE.filter((key) => isConfigured(constraints, key, defaults));

/** What a version saves: its constraints and which of them are set. */
export const settingsSnapshot = (constraints, defaults) => ({
  constraints: constraints ?? {},
  configured: configuredKeys(constraints, defaults),
});

/** Settings started empty: every constraint at the school's defaults. */
export const emptySettings = (defaults) => settingsSnapshot(defaultConstraints(defaults ?? undefined), defaults);

const stable = (value) => {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, stable(value[key])]));
  }
  return value;
};

/** Compares two sets of constraints whatever order their keys come back in. */
export const settingsKey = (constraints) => JSON.stringify(stable(constraints ?? {}));
