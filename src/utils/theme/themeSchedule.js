export const DEFAULT_SCHEDULE = { start: "18:00", end: "06:00" };

export const SCHEDULE_PRESETS = [
  { id: "sunset", start: "18:00", end: "06:00" },
  { id: "evening", start: "19:00", end: "07:00" },
  { id: "late", start: "22:00", end: "06:00" },
];

export function toMinutes(time) {
  const [hours, minutes] = String(time ?? "").split(":").map(Number);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return null;
  return (((hours * 60 + minutes) % 1440) + 1440) % 1440;
}

export function minutesOfDay(date = new Date()) {
  return date.getHours() * 60 + date.getMinutes();
}

export function isWithinSchedule(schedule, date = new Date()) {
  const start = toMinutes(schedule?.start ?? DEFAULT_SCHEDULE.start);
  const end = toMinutes(schedule?.end ?? DEFAULT_SCHEDULE.end);
  if (start === null || end === null || start === end) return false;
  const now = minutesOfDay(date);
  return start < end ? now >= start && now < end : now >= start || now < end;
}

export function minutesUntilSwitch(schedule, date = new Date()) {
  const dark = isWithinSchedule(schedule, date);
  const target = toMinutes(dark ? schedule?.end : schedule?.start);
  if (target === null) return null;
  const diff = (target - minutesOfDay(date) + 1440) % 1440;
  return diff === 0 ? 1440 : diff;
}

export function formatDuration(totalMinutes) {
  if (totalMinutes == null) return "";
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

export function formatTime(time, { locale = "en-GB", hour12 } = {}) {
  const value = toMinutes(time);
  if (value === null) return "--:--";
  const date = new Date(2000, 0, 1, Math.floor(value / 60), value % 60);
  return new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", hour12 }).format(date);
}

export function scheduleDuration(schedule) {
  const start = toMinutes(schedule?.start);
  const end = toMinutes(schedule?.end);
  if (start === null || end === null) return 0;
  return (end - start + 1440) % 1440;
}

export function prefersDarkScheme() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches;
}

export function resolveDarkMode(theme, date = new Date(), systemDark = prefersDarkScheme()) {
  if (theme.syncWithTime) return isWithinSchedule(theme.schedule, date);
  const mode = theme.mode ?? (theme.darkMode ? "dark" : "light");
  if (mode === "system") return Boolean(systemDark);
  return mode === "dark";
}
