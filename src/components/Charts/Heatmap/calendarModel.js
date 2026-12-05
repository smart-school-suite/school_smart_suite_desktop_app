// Dates → a week × weekday grid for CalendarHeatmap. Local dates only (no
// time zones): "2026-03-04" means 4 March wherever the app runs.

const DAY = 24 * 60 * 60 * 1000;

/** Date or "yyyy-mm-dd" → local midnight Date. */
export function toDate(input) {
  if (input instanceof Date) return new Date(input.getFullYear(), input.getMonth(), input.getDate());
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(input));
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const d = new Date(input);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export const dateKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// Adding days by calendar date (not 24 h) stays correct across daylight-saving changes.
export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const daysBetween = (a, b) => Math.round((b - a) / DAY);

export const startOfWeek = (d, weekStartsOn) => addDays(d, -((d.getDay() - weekStartsOn + 7) % 7));

/**
 * Builds rows (weekdays), columns (weeks), the cell data and month groups.
 *
 * data:        [{ date, value? }] — values on the same day are added up (a
 *              missing value counts as 1, so raw records work as is)
 * startDate / endDate / weeks: the range; defaults to `weeks` weeks up to
 *              the latest date in the data (or today)
 * weekStartsOn: 0 = Sunday, 1 = Monday
 * days:        weekdays to show, e.g. [1, 2, 3, 4, 5] for a school week
 */
export function buildCalendar({ data = [], startDate, endDate, weeks = 26, weekStartsOn = 1, days, locale }) {
  const totals = new Map();
  let latest = null;
  for (const item of data) {
    if (!item?.date) continue;
    const d = toDate(item.date);
    const key = dateKey(d);
    totals.set(key, (totals.get(key) ?? 0) + (item.value === undefined ? 1 : Number(item.value) || 0));
    if (!latest || d > latest) latest = d;
  }

  const end = endDate ? toDate(endDate) : latest ?? toDate(new Date());
  const start = startDate ? toDate(startDate) : addDays(startOfWeek(end, weekStartsOn), -(weeks - 1) * 7);
  const firstWeek = startOfWeek(start, weekStartsOn);
  const weekCount = Math.floor(daysBetween(firstWeek, end) / 7) + 1;

  const weekdayFmt = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const monthFmt = new Intl.DateTimeFormat(locale, { month: "short" });
  const monthYearFmt = new Intl.DateTimeFormat(locale, { month: "short", year: "numeric" });
  const dayFmt = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });

  const order = Array.from({ length: 7 }, (_, i) => (weekStartsOn + i) % 7).filter((d) => !days || days.includes(d));
  // 4 Jan 1970 was a Sunday: a fixed date for each weekday's name.
  const rows = order.map((d) => ({ key: d, label: weekdayFmt.format(new Date(1970, 0, 4 + d)) }));

  const columns = Array.from({ length: weekCount }, (_, w) => {
    const weekStart = addDays(firstWeek, w * 7);
    return { key: dateKey(weekStart), label: `Week of ${dayFmt.format(weekStart)}`, weekStart };
  });

  const cells = [];
  for (const column of columns) {
    for (const d of order) {
      const date = addDays(column.weekStart, (d - weekStartsOn + 7) % 7);
      const outside = date < start || date > end;
      const key = dateKey(date);
      cells.push({ row: d, column: column.key, date, hidden: outside, value: outside ? null : totals.get(key) ?? null });
    }
  }

  // Month labels: each week belongs to the month of its middle day (kept in range).
  const spansYears = start.getFullYear() !== end.getFullYear();
  const groups = [];
  columns.forEach((column, index) => {
    let mid = addDays(column.weekStart, 3);
    if (mid < start) mid = start;
    if (mid > end) mid = end;
    const id = `${mid.getFullYear()}-${mid.getMonth()}`;
    const last = groups[groups.length - 1];
    if (last && last.id === id) {
      last.span += 1;
    } else {
      const withYear = spansYears && (groups.length === 0 || mid.getMonth() === 0);
      groups.push({ id, start: index, span: 1, label: (withYear ? monthYearFmt : monthFmt).format(mid) });
    }
  });

  return { rows, columns: columns.map(({ key, label }) => ({ key, label })), cells, groups, start, end };
}
