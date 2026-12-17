import { toMinutes } from "./timeUtils";

/**
 * The same layout rules as the API's DayPeriodGenerator, so what the wizard
 * shows is what generation produces.
 *
 * Breaks stay at their clock times: they are clipped to the school day and
 * overlapping or touching breaks are merged. Each free stretch left between
 * them is filled from its start with full-length periods, so the next period
 * starts as soon as a break ends. Time too short for one more period is left
 * free. All values are minutes from midnight.
 */
export function layoutDay(open, close, duration, breaks = []) {
  const clipped = breaks
    .map((item) => ({ start: Math.max(open, item.start), end: Math.min(close, item.end), name: item.name ?? "Break" }))
    .filter((item) => item.end > item.start)
    .sort((a, b) => a.start - b.start || a.end - b.end);

  const merged = [];
  clipped.forEach((item) => {
    const last = merged[merged.length - 1];
    if (last && item.start <= last.end) {
      last.end = Math.max(last.end, item.end);
      if (!last.name.includes(item.name)) last.name = `${last.name} & ${item.name}`;
      return;
    }
    merged.push({ ...item });
  });

  const periods = [];
  const idle = [];
  if (!(duration > 0) || close <= open) return { periods, breaks: merged, idle };

  let cursor = open;
  const stretches = [];
  merged.forEach((item) => {
    if (item.start > cursor) stretches.push([cursor, item.start]);
    cursor = Math.max(cursor, item.end);
  });
  if (cursor < close) stretches.push([cursor, close]);

  stretches.forEach(([start, end]) => {
    let at = start;
    while (at + duration <= end) {
      periods.push({ start: at, end: at + duration });
      at += duration;
    }
    if (at < end) idle.push({ start: at, end });
  });

  return { periods, breaks: merged, idle };
}

/**
 * Every break of a day, in minutes: the main break (or its custom time),
 * plus the additional breaks that apply that day. A day without a break has none.
 */
export function breaksForDay(breakPeriod, day) {
  if (!breakPeriod || breakPeriod.mode === "none" || (breakPeriod.no_break_exceptions ?? []).includes(day)) return [];

  const breaks = [];
  const custom = (breakPeriod.day_exceptions ?? []).find((item) => item.day === day);
  const main = custom ?? breakPeriod;
  const mainStart = toMinutes(main.start_time?.value ?? main.start_time);
  const mainEnd = toMinutes(main.end_time?.value ?? main.end_time);
  if (mainStart !== null && mainEnd !== null && mainEnd > mainStart) {
    breaks.push({ start: mainStart, end: mainEnd, name: "Break" });
  }

  (breakPeriod.additional_breaks ?? []).forEach((item) => {
    if (item.days?.length && !item.days.includes(day)) return;
    const start = toMinutes(item.start_time);
    const end = toMinutes(item.end_time);
    if (start !== null && end !== null && end > start) breaks.push({ start, end, name: item.name || "Break" });
  });

  return breaks;
}
