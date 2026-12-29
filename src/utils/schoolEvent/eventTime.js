import { differenceInCalendarDays, differenceInMinutes, format, isSameDay, parseISO } from "date-fns";
import { tr } from "../../i18n/T";

/**
 * Event times are the wall-clock time the school entered ("2027-01-04 08:00"
 * or an ISO string). Read them without any timezone suffix, so they are not
 * shifted to the viewer's timezone.
 */
export const wallClock = (value) => {
  const text = String(value ?? "").match(/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2})?/)?.[0];
  if (!text) return null;
  const date = parseISO(text.replace(" ", "T"));
  return Number.isNaN(date.getTime()) ? null : date;
};

export const EVENT_DAY_TIME = "EEE d MMM yyyy, HH:mm";

/** "Fri 1 Jan 2027, 08:00", or "—". */
export const showEventDate = (value, pattern = EVENT_DAY_TIME) => {
  const date = wallClock(value);
  return date ? format(date, pattern) : "—";
};

/** "Fri 1 Jan 2027, 08:00 – 17:00", or the two full dates when it spans days. */
export const showEventRange = (startValue, endValue) => {
  const start = wallClock(startValue);
  const end = wallClock(endValue);
  if (!start || !end) return null;
  return isSameDay(start, end)
    ? `${format(start, EVENT_DAY_TIME)} – ${format(end, "HH:mm")}`
    : `${format(start, EVENT_DAY_TIME)} – ${format(end, EVENT_DAY_TIME)}`;
};

/** How long the event lasts: "45 min", "3 h 30 min", "2 days"; null when unknown. */
export function eventDuration(startValue, endValue) {
  const start = wallClock(startValue);
  const end = wallClock(endValue);
  if (!start || !end || end < start) return null;
  const days = differenceInCalendarDays(end, start);
  if (days >= 1) return days + 1 === 1 ? tr("1 day") : tr("{{count}} days", { count: days + 1 });
  const minutes = differenceInMinutes(end, start);
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return tr("{{count}} min", { count: rest });
  return rest ? tr("{{hours}} h {{minutes}} min", { hours, minutes: rest }) : tr("{{count}} h", { count: hours });
}
