// Helpers for the notifications the API returns (Laravel database
// notifications: { id, type, data: { type, title, body | message, … },
// read_at, created_at }). Everything here tolerates missing or malformed
// fields so one bad record can't break the list.

/** Groups the API's `data.type` values into a few categories with an icon each. */
const CATEGORY_BY_TYPE = {
  exam: ["exam_created", "exam_results_available", "exam_resit_results_available", "exam_timetable_created", "exam_timetable_published"],
  fee: ["fee", "fee_schedule_available", "admin_fee_schedule_published", "additional_fee_reminder", "resit_payment_successful"],
  event: ["school_events"],
  announcement: ["announcement", "scheduled_announcement", "scheduled_announcement_reminder"],
  timetable: ["timetable_available", "availability_request", "availability_submitted", "new_semester_available"],
  people: ["student_created", "specialty_assigned"],
};

const TYPE_TO_CATEGORY = Object.fromEntries(
  Object.entries(CATEGORY_BY_TYPE).flatMap(([category, types]) => types.map((type) => [type, category]))
);

/**
 * Falls back on keywords for types not listed above (new notifications,
 * election_…, and the admin activity types the API sends as
 * "<thing>_<action>", e.g. department_deleted, hall_created, expense_updated,
 * student_batch_activated). The school-structure, course, hall and expense
 * checks come first so "student_batch_…" is not read as a person.
 */
function categoryOf(type) {
  if (!type) return "general";
  if (TYPE_TO_CATEGORY[type]) return TYPE_TO_CATEGORY[type];
  if (/^(department|specialty|student_batch)_/.test(type)) return "structure";
  if (/^course_/.test(type)) return "course";
  if (/^hall_/.test(type)) return "facility";
  if (/expense/.test(type)) return "expense";
  if (/exam|result|resit/.test(type)) return "exam";
  if (/fee|payment|tuition|registration/.test(type)) return "fee";
  if (/event/.test(type)) return "event";
  if (/announce/.test(type)) return "announcement";
  if (/timetable|semester|availability/.test(type)) return "timetable";
  if (/election/.test(type)) return "election";
  if (/student|teacher|admin|parent|specialty/.test(type)) return "people";
  return "general";
}

const text = (value) => (typeof value === "string" ? value.trim() : typeof value === "number" ? String(value) : "");

function payloadOf(raw) {
  const data = raw?.data;
  if (data && typeof data === "object") return data;
  if (typeof data === "string") {
    try {
      const parsed = JSON.parse(data);
      return parsed && typeof parsed === "object" ? parsed : { message: data };
    } catch {
      return { message: data };
    }
  }
  return {};
}

function toTime(value) {
  const time = value ? new Date(value).getTime() : NaN;
  return Number.isFinite(time) ? time : null;
}

/**
 * One API notification → { id, title, message, category, createdAt, read }.
 * Returns null for something that isn't a notification, or has nothing to show.
 */
export function normalizeNotification(raw, fallbackRead = false) {
  if (!raw || typeof raw !== "object") return null;
  const data = payloadOf(raw);
  const message = text(data.body) || text(data.message) || text(data.description);
  const rawTitle = text(data.title);
  if (!rawTitle && !message) return null; // nothing to show
  const title = rawTitle || "Notification";
  return {
    id: String(raw.id ?? `${raw.created_at ?? ""}-${title}-${message}`),
    title,
    message,
    category: categoryOf(text(data.type)),
    createdAt: toTime(raw.created_at),
    read: raw.read_at ? true : fallbackRead,
  };
}

/**
 * The API's `{ unread: [], read: [] }` → one list, newest first, without
 * duplicates. Unknown shapes give an empty list.
 */
export function normalizeNotifications(payload) {
  const unread = Array.isArray(payload?.unread) ? payload.unread : [];
  const read = Array.isArray(payload?.read) ? payload.read : [];
  const seen = new Set();
  const items = [];
  for (const [list, isRead] of [[unread, false], [read, true]]) {
    for (const raw of list) {
      const item = normalizeNotification(raw, isRead);
      if (!item || seen.has(item.id)) continue;
      seen.add(item.id);
      items.push(item);
    }
  }
  return items.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
}

const DAY = 86_400_000;
const startOfDay = (time) => {
  const date = new Date(time);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
};

/** Splits a newest-first list into Today / Yesterday / Earlier this week / Older. */
export function groupByDay(items, now = Date.now()) {
  const today = startOfDay(now);
  const groups = [
    { key: "today", label: "Today", from: today },
    { key: "yesterday", label: "Yesterday", from: today - DAY },
    { key: "week", label: "Earlier this week", from: today - 6 * DAY },
    { key: "older", label: "Older", from: -Infinity },
  ].map((group) => ({ ...group, items: [] }));
  for (const item of items) {
    const time = item.createdAt ?? -Infinity;
    (groups.find((group) => time >= group.from) ?? groups[groups.length - 1]).items.push(item);
  }
  return groups.filter((group) => group.items.length > 0);
}

/** "Just now", "5 min ago", "3 h ago", then "Mon 14:05" this week, then "12 Mar" / "12 Mar 2025". */
export function formatNotificationTime(time, now = Date.now()) {
  if (time === null || time === undefined) return "";
  const seconds = Math.max(0, Math.round((now - time) / 1000));
  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (time >= startOfDay(now)) return `${Math.floor(seconds / 3600)} h ago`;
  const date = new Date(time);
  const clock = date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  if (time >= startOfDay(now) - DAY) return `Yesterday ${clock}`;
  if (time >= startOfDay(now) - 6 * DAY) return `${date.toLocaleDateString("en-GB", { weekday: "short" })} ${clock}`;
  const sameYear = date.getFullYear() === new Date(now).getFullYear();
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(sameYear ? {} : { year: "numeric" }) });
}

/** Full date for the tooltip, e.g. "Thursday 5 December 2026, 14:05". */
export function formatFullTime(time) {
  if (time === null || time === undefined) return "";
  return new Date(time).toLocaleString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

/** Messages use **bold** markers; split them into [{ text, bold }] (no HTML is ever injected). */
export function parseEmphasis(value) {
  if (!value) return [];
  return value
    .split(/\*\*(.+?)\*\*/g)
    .map((part, index) => ({ text: part, bold: index % 2 === 1 }))
    .filter((part) => part.text !== "");
}

/** Same text without the ** markers, for titles and screen readers. */
export const plainText = (value) => (value ? value.replace(/\*\*(.+?)\*\*/g, "$1").replace(/\s+/g, " ").trim() : "");

/** Badge text: "1" … "99", then "99+". */
export const badgeLabel = (count) => (count > 99 ? "99+" : String(count));
