// Builds everything the Financial dashboard shows for one period from the
// monthly ledger. Pure functions, no React: when the analytics API exists it
// can return this summary shape directly and the dashboard won't change.
//
// Fee accounting for a period (per category, and in total):
//   owed at start  = everything billed before the period − everything paid before it
//   expected       = owed at start + billed during the period
//   collected      = payments received during the period
//   outstanding    = expected − collected            (what is still owed at the end)
//   collection rate = collected ÷ expected
// So money collected in the overview, in the fee cards and in the financial
// position is always the same figure, and outstanding rolls forward from one
// period to the next.

import { monthLabel, toIndex } from "./periods";

const sumBy = (rows, pick) => rows.reduce((total, row) => total + pick(row), 0);
const pct = (part, whole) => (whole ? (part / whole) * 100 : null);
const changePct = (current, previous) => (previous ? ((current - previous) / previous) * 100 : null);

/** Smallest chart window: a year of months, ending with the period. */
const WINDOW_MONTHS = 12;
const MAX_WINDOW_MONTHS = 24;

export function buildFinancialSummary({ ledger, feeCategories, expenseCategories, ledgerStart, openingBalances = {} }, period) {
  const first = toIndex(ledgerStart);
  const rowsIn = (start, end) => ledger.slice(Math.max(0, start - first), Math.max(0, end - first + 1));
  const before = (start) => ledger.slice(0, Math.max(0, start - first));

  // ---- fees ------------------------------------------------------------------
  const feeFigures = (key, start, end) => {
    const prior = before(start);
    const rows = rowsIn(start, end);
    const opening = (openingBalances[key] ?? 0) + sumBy(prior, (r) => r.billed[key] - r.collected[key]);
    const billed = sumBy(rows, (r) => r.billed[key]);
    const collected = sumBy(rows, (r) => r.collected[key]);
    const expected = opening + billed;
    return { opening, billed, collected, expected, outstanding: expected - collected, rate: pct(collected, expected) };
  };

  const windowStart = Math.max(first, period.end - Math.min(MAX_WINDOW_MONTHS, Math.max(WINDOW_MONTHS, period.months)) + 1);
  const windowRows = rowsIn(windowStart, period.end);
  const windowIndex = (i) => windowStart + i;
  const highlight = [period.start - windowStart, period.end - windowStart];

  const fees = feeCategories.map(({ key, label }) => {
    const current = feeFigures(key, period.start, period.end);
    const previous = period.previous ? feeFigures(key, period.previous.start, period.previous.end) : null;
    // Owed at the end of each month of the period, for the monthly detail.
    let owed = current.opening;
    const detail = rowsIn(period.start, period.end).map((r, i) => {
      owed += r.billed[key] - r.collected[key];
      return { label: monthLabel(period.start + i, "year"), billed: r.billed[key], collected: r.collected[key], owedAtEnd: owed };
    });
    return {
      key,
      label,
      ...current,
      previous,
      change: previous ? changePct(current.collected, previous.collected) : null,
      rateChange: previous && current.rate !== null && previous.rate !== null ? current.rate - previous.rate : null,
      monthly: windowRows.map((r, i) => ({ label: monthLabel(windowIndex(i), "year"), short: monthLabel(windowIndex(i)), value: r.collected[key] })),
      detail,
    };
  });

  // ---- revenue (fees collected) ------------------------------------------------
  const revenueTotal = sumBy(fees, (f) => f.collected);
  const revenuePrevious = period.previous ? sumBy(fees, (f) => f.previous.collected) : null;
  const revenue = {
    total: revenueTotal,
    previous: revenuePrevious,
    change: revenuePrevious ? changePct(revenueTotal, revenuePrevious) : null,
    bySource: fees.map((f) => ({
      key: f.key,
      label: f.label,
      amount: f.collected,
      share: pct(f.collected, revenueTotal) ?? 0,
      previous: f.previous?.collected ?? null,
      change: f.change,
    })),
  };

  // ---- outstanding fees ----------------------------------------------------------
  const outstandingTotal = sumBy(fees, (f) => f.outstanding);
  const outstanding = {
    total: outstandingTotal,
    previous: period.previous ? sumBy(fees, (f) => f.previous.outstanding) : null,
    expected: sumBy(fees, (f) => f.expected),
    rate: pct(revenueTotal, sumBy(fees, (f) => f.expected)),
    byCategory: fees.map((f) => ({ key: f.key, label: f.label, amount: f.outstanding, share: pct(f.outstanding, outstandingTotal) ?? 0 })),
  };

  // ---- expenditure ---------------------------------------------------------------
  const spent = (start, end) => {
    const rows = rowsIn(start, end);
    const byKey = Object.fromEntries(expenseCategories.map(({ key }) => [key, sumBy(rows, (r) => r.expenses[key])]));
    return { byKey, total: Object.values(byKey).reduce((a, b) => a + b, 0) };
  };
  const spentNow = spent(period.start, period.end);
  const spentBefore = period.previous ? spent(period.previous.start, period.previous.end) : null;
  const expenditure = {
    total: spentNow.total,
    previous: spentBefore?.total ?? null,
    change: spentBefore ? changePct(spentNow.total, spentBefore.total) : null,
    monthlyAverage: spentNow.total / period.months,
    byCategory: expenseCategories
      .map(({ key, label }) => ({
        key,
        label,
        amount: spentNow.byKey[key],
        share: pct(spentNow.byKey[key], spentNow.total) ?? 0,
        previous: spentBefore?.byKey[key] ?? null,
        change: spentBefore ? changePct(spentNow.byKey[key], spentBefore.byKey[key]) : null,
      }))
      .sort((a, b) => b.amount - a.amount),
  };

  // ---- month by month, over the chart window ----------------------------------------
  const trend = windowRows.map((r, i) => {
    const index = windowIndex(i);
    const lastYear = index - 12 >= first ? ledger[index - 12 - first] : null;
    const collected = sumBy(feeCategories, ({ key }) => r.collected[key]);
    const expenses = sumBy(expenseCategories, ({ key }) => r.expenses[key]);
    return {
      index,
      label: monthLabel(index, "year"),
      short: monthLabel(index),
      inPeriod: index >= period.start && index <= period.end,
      revenue: collected,
      revenueLastYear: lastYear ? sumBy(feeCategories, ({ key }) => lastYear.collected[key]) : null,
      expenditure: expenses,
      net: collected - expenses,
      expenses: r.expenses,
    };
  });

  // ---- financial position ------------------------------------------------------------
  const net = revenueTotal - spentNow.total;
  const position = {
    collected: revenueTotal,
    spent: spentNow.total,
    net,
    previousNet: period.previous && spentBefore ? revenuePrevious - spentBefore.total : null,
    spentPer100: revenueTotal ? (spentNow.total / revenueTotal) * 100 : null,
    monthsInDeficit: trend.filter((m) => m.inPeriod && m.net < 0).length,
  };

  return { period, revenue, fees, outstanding, expenditure, position, trend, highlight };
}

/**
 * A few observations worth reading, worked out from the summary. Each is
 * { id, tone: "good" | "bad" | "watch" | "info", title, detail, section }.
 * `money` formats amounts ({ compact }). At most `limit`, most telling first.
 */
export function deriveInsights(summary, money, limit = 4) {
  const { revenue, fees, expenditure, outstanding, position, period } = summary;
  const against = period.previous ? period.previous.label : null;
  const out = [];

  if (revenue.change !== null && Math.abs(revenue.change) >= 1) {
    const up = revenue.change > 0;
    const driver = [...revenue.bySource]
      .filter((s) => s.previous !== null)
      .sort((a, b) => Math.abs(b.amount - b.previous) - Math.abs(a.amount - a.previous))[0];
    const diff = driver ? driver.amount - driver.previous : 0;
    out.push({
      id: "revenue",
      tone: up ? "good" : "bad",
      title: `Revenue is ${up ? "up" : "down"} ${Math.abs(revenue.change).toFixed(1)}% on ${against}`,
      detail: driver
        ? `${driver.label} ${diff >= 0 ? "brought in" : "fell by"} ${money.compact(Math.abs(diff))} ${diff >= 0 ? "more" : ""}`.trim() + "."
        : "",
      section: "fin-revenue",
      weight: 100 + Math.abs(revenue.change), // the headline: always first
    });
  }

  const rateMover = fees.filter((f) => f.rateChange !== null).sort((a, b) => Math.abs(b.rateChange) - Math.abs(a.rateChange))[0];
  if (rateMover && Math.abs(rateMover.rateChange) >= 1) {
    const up = rateMover.rateChange > 0;
    out.push({
      id: `rate-${rateMover.key}`,
      tone: up ? "good" : "bad",
      title: `Collection rate for ${rateMover.label.toLowerCase()} ${up ? "rose" : "fell"} ${Math.abs(rateMover.rateChange).toFixed(1)} points`,
      detail: `${rateMover.rate.toFixed(1)}% of what was due has come in, against ${rateMover.previous.rate.toFixed(1)}% in ${against}.`,
      section: "fin-collection",
      weight: Math.abs(rateMover.rateChange) * 2,
    });
  }

  const riser = expenditure.byCategory
    .filter((c) => c.change !== null && c.change >= 10 && c.amount - c.previous >= 500000)
    .sort((a, b) => b.amount - b.previous - (a.amount - a.previous))[0];
  if (riser) {
    out.push({
      id: `spend-${riser.key}`,
      tone: "watch",
      title: `${riser.label} spending rose ${riser.change.toFixed(0)}%`,
      detail: `${money.compact(riser.amount)} against ${money.compact(riser.previous)} in ${against}.`,
      section: "fin-expenditure",
      weight: riser.change / 4,
    });
  }

  if (position.net < 0) {
    out.push({
      id: "deficit",
      tone: "bad",
      title: "Spending exceeded collections",
      detail: `${money.compact(-position.net)} more was spent than collected in ${period.label}.`,
      section: "fin-position",
      weight: 40,
    });
  }

  const largestOwed = [...outstanding.byCategory].sort((a, b) => b.amount - a.amount)[0];
  if (largestOwed && outstanding.total > 0) {
    out.push({
      id: "outstanding",
      tone: "info",
      title: `${largestOwed.label} are ${largestOwed.share.toFixed(0)}% of what students owe`,
      detail: `${money.compact(largestOwed.amount)} of the ${money.compact(outstanding.total)} outstanding at the end of ${monthLabel(period.end, "year")}.`,
      section: "fin-position",
      weight: 1,
    });
  }

  return out.sort((a, b) => b.weight - a.weight).slice(0, limit);
}
