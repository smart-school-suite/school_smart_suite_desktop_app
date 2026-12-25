import { tr } from "../../i18n/T";
// Break periods are optional: some schools have none, and classes then run
// back to back. The school says which in the break period wizard
// (break_period.mode); older saved state without a mode counts as having
// breaks when a default break time is set.

export const BREAK_MODE = Object.freeze({ BREAKS: "breaks", NONE: "none" });

const timeOf = (field) => (field && typeof field === "object" ? field.value : field);

/** A complete default break (start and end time). */
export const hasDefaultBreak = (breakPeriod) =>
  Boolean(timeOf(breakPeriod?.start_time) && timeOf(breakPeriod?.end_time));

/** "breaks", "none", or null while the school hasn't chosen. */
export const breakMode = (breakPeriod) =>
  breakPeriod?.mode ?? (hasDefaultBreak(breakPeriod) ? BREAK_MODE.BREAKS : null);

/** Breaks are sent with the timetable only when chosen and complete. */
export const usesBreaks = (breakPeriod) =>
  breakMode(breakPeriod) === BREAK_MODE.BREAKS && hasDefaultBreak(breakPeriod);

/** Breaks were chosen but the default break time is still missing. */
export const breaksIncomplete = (breakPeriod) =>
  breakMode(breakPeriod) === BREAK_MODE.BREAKS && !hasDefaultBreak(breakPeriod);

/** One line for summaries: "12:00 – 12:30 + 1 more", "No breaks", … */
export const describeBreaks = (breakPeriod) => {
  const mode = breakMode(breakPeriod);
  if (mode === BREAK_MODE.NONE) return tr("No breaks");
  if (mode === null) return tr("No breaks (optional)");
  if (!hasDefaultBreak(breakPeriod)) return tr("Not finished");
  const main = `${timeOf(breakPeriod.start_time)} – ${timeOf(breakPeriod.end_time)}`;
  const more = (breakPeriod.additional_breaks ?? []).filter((item) => item.start_time && item.end_time).length;
  return more ? `${main} + ${more} more` : main;
};
