import { differenceInCalendarDays, isValid, parseISO, startOfDay } from "date-fns";
import RectangleSkeleton from "../SkeletonPageLoader/RectangularSkeleton";
import { SECTION_HEADING_CLASS } from "../../utils/finance/additionalFeePayment";
import { formatDate } from "../../DrawerContent/Finance/FeeTransactionDetails";
import { tr } from "../../i18n/T";

/** Shared layout pieces of the details drawers (student, exam, semester). */

export const DAY = "dd MMM yyyy";
export const show = (value) => (value === null || value === undefined || value === "" ? "—" : value);

/** One figure in the strip under a drawer's summary. */
export function Fact({ label, value, last = false }) {
  return (
    <div
      className={`d-flex flex-column gap-1 p-2 flex-grow-1 overflow-hidden ${last ? "" : "border-end"}`}
      style={{ flexBasis: 0 }}
    >
      <span className="font-size-xs text-iron-500">{label}</span>
      <span className="font-size-sm fw-semibold text-truncate" title={typeof value === "string" ? value : undefined}>
        {show(value)}
      </span>
    </div>
  );
}

/** A titled group of rows. */
export function Section({ title, children }) {
  return (
    <section className="d-flex flex-column gap-2">
      <span className={SECTION_HEADING_CLASS}>{title}</span>
      {children}
    </section>
  );
}

/** Placeholder in the shape of a summary card followed by sections. */
export function DetailsSkeleton({ sections = [3, 2, 2] }) {
  return (
    <div className="d-flex flex-column gap-3">
      <div className="border rounded-3 d-flex flex-column gap-2 p-2">
        <div className="d-flex flex-row align-items-center gap-2">
          <RectangleSkeleton width="2.5rem" height="2.5rem" />
          <div className="d-flex flex-column gap-2 flex-grow-1">
            <RectangleSkeleton width="40%" height="0.9rem" />
            <RectangleSkeleton width="25%" height="0.7rem" />
          </div>
        </div>
        <RectangleSkeleton width="100%" height="2.5rem" />
      </div>
      {sections.map((rows, section) => (
        <div key={section} className="d-flex flex-column gap-2">
          <RectangleSkeleton width="20%" height="0.7rem" />
          <div className="border rounded-3 d-flex flex-column gap-2 p-2">
            {[...Array(rows)].map((_, index) => (
              <RectangleSkeleton key={index} width="100%" height="0.9rem" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

const toDay = (value) => {
  if (!value) return null;
  const date = parseISO(String(value));
  return isValid(date) ? startOfDay(date) : null;
};

/** Days covered by a start and end date, both included (12–12 Jan is 1 day). */
export function calendarDays(start, end) {
  const from = toDay(start);
  const to = toDay(end);
  if (!from || !to || to < from) return null;
  return differenceInCalendarDays(to, from) + 1;
}

export const daysLabel = (count) =>
  count === null || count === undefined ? "—" : count === 1 ? tr("1 day") : tr("{{count}} days", { count });

/** Where a dated period stands today: upcoming, running or ended. */
export function periodStatus(start, end) {
  const from = toDay(start);
  const to = toDay(end);
  if (!from || !to) return null;
  const today = startOfDay(new Date());
  if (today < from) return "upcoming";
  if (today > to) return "finished";
  return "active";
}

/** One line on timing: "Starts in 3 days", "Day 2 of 5 · ends 20 Jan 2027", "Ended 20 Jan 2027". */
export function scheduleNote(start, end) {
  const status = periodStatus(start, end);
  const today = startOfDay(new Date());
  if (status === "upcoming") {
    const days = differenceInCalendarDays(toDay(start), today);
    return days === 1 ? tr("Starts tomorrow") : tr("Starts in {{count}} days", { count: days });
  }
  if (status === "active") {
    const day = differenceInCalendarDays(today, toDay(start)) + 1;
    const total = calendarDays(start, end);
    const ends = toDay(end).getTime() === today.getTime() ? tr("ends today") : tr("ends {{date}}", { date: formatDate(end, DAY) });
    return `${tr("Day {{day}} of {{total}}", { day, total })} · ${ends}`;
  }
  if (status === "finished") return tr("Ended {{date}}", { date: formatDate(end, DAY) });
  return "—";
}

/** "12 Jan 2027 → 20 Jan 2027" with the timing note under it. */
export function DateRange({ start, end }) {
  const status = periodStatus(start, end);
  const tone = status === "active" ? "text-fern-600" : status === "upcoming" ? "text-primary-500" : "text-iron-500";
  return (
    <div className="d-flex flex-column gap-1">
      <span className="font-size-sm fw-semibold">
        {formatDate(start, DAY)} <span className="text-iron-400 fw-normal">→</span> {formatDate(end, DAY)}
      </span>
      <span className={`font-size-xs fw-medium ${tone}`}>{scheduleNote(start, end)}</span>
    </div>
  );
}
