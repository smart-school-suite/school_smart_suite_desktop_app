// Turns the additional-fees analytics payload into what the dashboard shows:
// totals, rates and changes, categories ranked by revenue, the monthly trend
// and a one-line takeaway. Missing or malformed fields count as zero so a
// partial payload never breaks the panel.

const num = (value) => {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : 0;
};
const rateOf = (part, whole) => (whole > 0 ? (part / whole) * 100 : null);
const changeOf = (current, previous) => (previous > 0 ? ((current - previous) / previous) * 100 : null);

const MONTH_LABELS = { jan: "Jan", feb: "Feb", mar: "Mar", apr: "Apr", may: "May", jun: "Jun", jul: "Jul", aug: "Aug", sep: "Sep", oct: "Oct", nov: "Nov", dec: "Dec" };

export function summarizeAdditionalFees(payload) {
  const data = payload && typeof payload === "object" ? payload : {};
  const summary = data.summary ?? {};
  const previous = summary.previous ?? {};

  const rawCategories = (Array.isArray(data.categories) ? data.categories : []).filter((row) => row && typeof row === "object");
  const categories = rawCategories
    .map((row, index) => {
      const expected = num(row.expected);
      const collected = Math.min(num(row.collected), expected || num(row.collected));
      const paid = num(row.paid_students);
      const partial = num(row.partial_students);
      const unpaid = num(row.unpaid_students);
      return {
        key: String(row.category_id ?? row.title ?? index),
        title: row.title ? String(row.title) : "Untitled fee",
        amount: num(row.amount),
        dueDate: row.due_date ?? null,
        expected,
        collected,
        outstanding: Math.max(0, expected - collected),
        rate: rateOf(collected, expected),
        overdue: num(row.overdue_amount),
        overdueStudents: num(row.overdue_students),
        students: { paid, partial, unpaid, total: paid + partial + unpaid || num(row.students_billed) },
      };
    })
    .sort((a, b) => b.collected - a.collected);

  // Totals: the summary when the API sends it, else the categories' sums.
  const sum = (key) => categories.reduce((total, row) => total + row[key], 0);
  const expected = num(summary.expected) || sum("expected");
  const collected = num(summary.collected) || sum("collected");
  const outstanding = summary.outstanding != null ? num(summary.outstanding) : Math.max(0, expected - collected);
  const overdue = summary.overdue_amount != null ? num(summary.overdue_amount) : sum("overdue");
  const maxExpected = Math.max(0, ...categories.map((row) => row.expected));
  categories.forEach((row) => {
    row.shareOfCollected = collected > 0 ? (row.collected / collected) * 100 : 0;
    row.barWidth = maxExpected > 0 ? (row.expected / maxExpected) * 100 : 0;
  });

  const rate = rateOf(collected, expected);
  const previousRate = rateOf(num(previous.collected), num(previous.expected));

  // Running totals through the academic year: how far collection has got by
  // each month, this year against last (monthly amounts fall after the
  // September billing peak, so the running total is what shows progress).
  let runningCurrent = 0;
  let runningPrevious = 0;
  const monthly = (Array.isArray(data.monthly) ? data.monthly : [])
    .filter((row) => row && typeof row === "object")
    .map((row, index, rows) => {
      const label = MONTH_LABELS[String(row.month).toLowerCase()] ?? String(row.month ?? "");
      const hasCurrent = row.current != null;
      const hasPrevious = row.previous != null;
      if (hasCurrent) runningCurrent += num(row.current);
      if (hasPrevious) runningPrevious += num(row.previous);
      // The latest month of this year is still running.
      const isLatest = hasCurrent && rows[index + 1]?.current == null;
      return {
        month: isLatest ? `${label} (to date)` : label,
        current: hasCurrent ? runningCurrent : null,
        previous: hasPrevious ? runningPrevious : null,
        currentMonth: hasCurrent ? num(row.current) : null,
      };
    });

  return {
    academicYear: data.academic_year ?? "",
    previousYear: data.previous_academic_year ?? "last year",
    asOf: data.as_of ?? null,
    expected,
    collected,
    outstanding,
    overdue,
    rate,
    previousRate,
    rateChange: rate !== null && previousRate !== null ? rate - previousRate : null,
    collectedChange: changeOf(collected, num(previous.collected)),
    overdueChange: changeOf(overdue, num(previous.overdue_amount)),
    previousCollected: num(previous.collected) || null,
    studentsOwing: num(summary.students_owing),
    studentsOverdue: num(summary.students_overdue),
    studentsOverduePrevious: previous.students_overdue != null ? num(previous.students_overdue) : null,
    feesPastDue: categories.filter((row) => row.overdue > 0).length,
    categories,
    monthly,
    takeaway: takeawayOf(categories),
  };
}

/** One sentence naming the fee that needs attention, or null when none stands out. */
function takeawayOf(categories) {
  const due = categories.filter((row) => row.overdueStudents > 0);
  if (due.length === 0) return null;
  const worst = [...due].sort((a, b) => (a.rate ?? 100) - (b.rate ?? 100))[0];
  const mostLate = [...due].sort((a, b) => b.overdueStudents - a.overdueStudents)[0];
  if (worst.key === mostLate.key) {
    return { title: worst.title, text: `has the lowest collection of the fees past their due date (${Math.round(worst.rate ?? 0)}%) and the most students behind (${worst.overdueStudents}).` };
  }
  return { title: mostLate.title, text: `has the most students past the deadline (${mostLate.overdueStudents}).` };
}
