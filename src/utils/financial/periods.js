// Reporting periods for the Financial dashboard. Months are handled as a
// single index (year * 12 + month) so ranges are plain number ranges.
//
// Academic calendar: Semester 1 runs Sep–Jan, Semester 2 Feb–Jun (Jul–Aug,
// the long vacation, counts with Semester 2). The financial year is the
// calendar year.

const SHORT = new Intl.DateTimeFormat("en-US", { month: "short" });
const SHORT_YEAR = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric" });
const LONG = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });

export const toIndex = ({ year, month }) => year * 12 + month;
export const fromIndex = (index) => ({ year: Math.floor(index / 12), month: ((index % 12) + 12) % 12 });
const dateOf = (index) => {
  const { year, month } = fromIndex(index);
  return new Date(year, month, 1);
};

/** "Nov", "Nov 2026" or "November 2026". */
export function monthLabel(index, style = "short") {
  const date = dateOf(index);
  if (style === "year") return SHORT_YEAR.format(date);
  if (style === "long") return LONG.format(date);
  return SHORT.format(date);
}

/** "Nov 2026", "Sep – Nov 2026" or "Dec 2025 – Nov 2026". */
export function rangeLabel(start, end) {
  if (start === end) return monthLabel(start, "year");
  const sameYear = fromIndex(start).year === fromIndex(end).year;
  return `${sameYear ? monthLabel(start) : monthLabel(start, "year")} – ${monthLabel(end, "year")}`;
}

export const PERIOD_TYPES = [
  { type: "month", label: "This month" },
  { type: "semester", label: "This semester" },
  { type: "academicYear", label: "This academic year" },
  { type: "financialYear", label: "This financial year" },
  { type: "custom", label: "Custom range" },
];

const academicStartYear = ({ year, month }) => (month >= 8 ? year : year - 1);

/**
 * Turns a period choice into month ranges.
 *
 *   resolvePeriod({ type: "semester" }, asOf, ledgerStart)
 *   → { type, name, start, end, months, label, previous: { start, end, label } | null, compareNote }
 *
 * `previous` is the period it is compared with: the month before for a
 * month; the same stretch one year earlier for a semester, academic year or
 * financial year (fees are seasonal, so last year's same weeks are the fair
 * comparison); the same number of months just before for a custom range.
 * It is null when the ledger doesn't reach back that far.
 */
export function resolvePeriod(choice, asOf, ledgerStart) {
  const now = toIndex(asOf);
  const first = toIndex(ledgerStart);
  const ay = academicStartYear(asOf);
  const ayName = `${ay}/${String(ay + 1).slice(2)}`;
  let start = now;
  let end = now;
  let name = monthLabel(now, "long");
  let previous = null;
  let compareNote = "";

  switch (choice.type) {
    case "semester": {
      const inFirst = asOf.month >= 8 || asOf.month === 0;
      start = toIndex(inFirst ? { year: ay, month: 8 } : { year: ay + 1, month: 1 });
      name = `Semester ${inFirst ? 1 : 2}, ${ayName}`;
      previous = { start: start - 12, end: end - 12 };
      compareNote = "same weeks of last year's semester";
      break;
    }
    case "academicYear":
      start = toIndex({ year: ay, month: 8 });
      name = `Academic year ${ayName}`;
      previous = { start: start - 12, end: end - 12 };
      compareNote = "same point of last academic year";
      break;
    case "financialYear":
      start = toIndex({ year: asOf.year, month: 0 });
      name = `Financial year ${asOf.year}`;
      previous = { start: start - 12, end: end - 12 };
      compareNote = "same months of last financial year";
      break;
    case "custom": {
      start = Math.max(first, Math.min(choice.from ?? now, now));
      end = Math.max(start, Math.min(choice.to ?? now, now));
      const length = end - start + 1;
      name = rangeLabel(start, end);
      previous = { start: start - length, end: start - 1 };
      compareNote = length === 1 ? "the month before" : `the ${length} months before`;
      break;
    }
    default:
      previous = { start: now - 1, end: now - 1 };
      compareNote = "the month before";
  }

  if (previous && previous.start < first) previous = null;
  return {
    type: choice.type,
    name,
    start,
    end,
    months: end - start + 1,
    label: rangeLabel(start, end),
    toDate: choice.type !== "custom" && choice.type !== "month",
    previous: previous ? { ...previous, label: rangeLabel(previous.start, previous.end) } : null,
    compareNote,
  };
}

/** Every month a custom range may use: [{ index, label }], oldest first. */
export function selectableMonths(asOf, ledgerStart) {
  const out = [];
  for (let i = toIndex(ledgerStart); i <= toIndex(asOf); i++) out.push({ index: i, label: monthLabel(i, "year") });
  return out;
}
