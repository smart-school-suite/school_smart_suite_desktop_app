/**
 * Mock financial ledger for the Financial dashboard while the analytics
 * engine is being built. It stands in for the analytics API: one row per
 * month with what was billed, what was paid and what was spent, by
 * category. Everything the dashboard shows is derived from these rows (see
 * utils/financial/financialSummary.js), so every total, share, rate and
 * comparison adds up.
 *
 * The university: about 1,300 students, two semesters a year
 * (Semester 1: Sep–Jan, Semester 2: Feb–Jun, long vacation Jul–Aug).
 *
 * Fees (FCFA per student per academic year):
 *   tuition       420,000 → 435,000 → 450,000, billed in two halves (Sep, Feb)
 *   registration   25,000 →  25,000 →  27,500, billed once (Sep)
 *   additional     55,000 →  55,000 →  60,000 (labs, library, ID card, medical
 *                  cover, exams), 60 % billed in Sep and 40 % in Feb
 *
 * Payments follow a collection curve from the month a bill is issued (most
 * students pay in the first weeks, a tail pays late, a share never pays and
 * stays outstanding, and a share of those old arrears is recovered each
 * month). OPENING_BALANCES holds what was still owed from earlier years when
 * the ledger starts. Expenses are monthly by category, with the usual
 * seasons: summer maintenance, September licences and supplies, the
 * December salary bonus, a January pay rise, hotter (costlier) months for
 * utilities.
 *
 * Replace this module with the analytics API response of the same shape.
 */

export const LEDGER_START = { year: 2024, month: 8 }; // September 2024 (month is 0-based)
export const AS_OF = { year: 2026, month: 10, day: 30 }; // books closed to 30 November 2026

export const FEE_CATEGORIES = [
  { key: "tuition", label: "Tuition fees" },
  { key: "registration", label: "Registration fees" },
  { key: "additional", label: "Additional fees" },
];

export const EXPENSE_CATEGORIES = [
  { key: "salaries", label: "Salaries & wages" },
  { key: "teaching", label: "Teaching & lab supplies" },
  { key: "utilities", label: "Utilities" },
  { key: "maintenance", label: "Maintenance & repairs" },
  { key: "administration", label: "Administration" },
  { key: "it", label: "IT & software" },
  { key: "studentServices", label: "Student services" },
  { key: "transport", label: "Transport & logistics" },
];

// Academic years in the ledger: students enrolled and fees per student.
const ACADEMIC_YEARS = [
  { startYear: 2024, students: 1180, tuition: 420000, registration: 25000, additional: 55000 },
  { startYear: 2025, students: 1236, tuition: 435000, registration: 25000, additional: 55000 },
  { startYear: 2026, students: 1312, tuition: 450000, registration: 27500, additional: 60000 },
];

// Share of a bill paid k months after it is issued (k = 0 is the billing month).
// What is left after the curve stays outstanding.
const COLLECTION_CURVES = {
  tuition: [0.3, 0.24, 0.16, 0.09, 0.05, 0.03, 0.02], // 89 % eventually paid
  registration: [0.55, 0.25, 0.09, 0.04, 0.02], // 95 %
  additional: [0.22, 0.2, 0.15, 0.1, 0.07, 0.05, 0.03], // 82 %
};

// How each academic year's students paid compared with the curve: 2026/27
// pays tuition faster after the new instalment reminders, registration a
// little slower (late registrations after the fee rise).
const PAYMENT_PACE = {
  2024: { tuition: 0.97, registration: 1, additional: 0.96 },
  2025: { tuition: 1, registration: 1, additional: 1 },
  2026: { tuition: 1.06, registration: 0.95, additional: 1.02 },
};

// Month-to-month wobble (±3 %) so the series look like real collections.
const WOBBLE = [1.012, 0.984, 1.026, 0.991, 1.008, 0.973, 1.019, 0.996, 1.031, 0.987, 1.004, 0.979];

// Fees still owed from years before the ledger starts (brought forward at 1 Sep 2024).
export const OPENING_BALANCES = { tuition: 98400000, registration: 2150000, additional: 14800000 };

// Old debts (bills past their collection curve) are partly recovered every
// month: students settle arrears to sit exams or collect transcripts.
const ARREARS_RECOVERY_PER_MONTH = { tuition: 0.055, registration: 0.07, additional: 0.04 };

const round = (value, step = 1000) => Math.round(value / step) * step;
const monthIndex = ({ year, month }) => year * 12 + month;
const fromIndex = (index) => ({ year: Math.floor(index / 12), month: index % 12 });

/** Bills issued in a month: { tuition, registration, additional } (FCFA). */
function billsFor({ year, month }) {
  const bills = { tuition: 0, registration: 0, additional: 0 };
  const ay = ACADEMIC_YEARS.find((y) => (month === 8 ? y.startYear === year : month === 1 && y.startYear === year - 1));
  if (!ay) return bills;
  if (month === 8) {
    bills.tuition = ay.students * ay.tuition * 0.5;
    bills.registration = ay.students * ay.registration;
    bills.additional = ay.students * ay.additional * 0.6;
  } else {
    bills.tuition = ay.students * ay.tuition * 0.5;
    bills.additional = ay.students * ay.additional * 0.4;
  }
  return bills;
}

const academicYearOfBill = ({ year, month }) => (month >= 8 ? year : year - 1);

/** Monthly expenses by category (FCFA), with seasons. */
function expensesFor({ year, month }) {
  const raise = year >= 2026 ? 1.05 : 1; // January 2026 pay rise
  const salaries = 30500000 * raise * (month === 11 ? 1.5 : 1); // December bonus
  const teaching = 3200000 * ([8, 1].includes(month) ? 2.1 : [9, 2].includes(month) ? 1.3 : month === 6 || month === 7 ? 0.45 : 1);
  const utilities = 2600000 * ([2, 3, 4].includes(month) ? 1.22 : [6, 7].includes(month) ? 0.8 : 1);
  const maintenance = 1400000 * (month === 7 ? 8.6 : month === 6 ? 5.4 : month === 0 ? 1.6 : 1) * (year >= 2026 && month >= 8 ? 1.55 : 1);
  const administration = 1900000 * (month === 8 ? 1.35 : 1);
  const it = 900000 * (month === 8 ? 9.5 : 1);
  const studentServices = 1200000 * (month === 10 ? 2.4 : month === 2 ? 1.8 : [6, 7].includes(month) ? 0.3 : 1);
  const transport = 1100000 * ([6, 7].includes(month) ? 0.55 : 1);
  const w = (i) => WOBBLE[(month + i) % 12];
  return {
    salaries: round(salaries, 10000),
    teaching: round(teaching * w(3)),
    utilities: round(utilities * w(5)),
    maintenance: round(maintenance * w(1)),
    administration: round(administration * w(7)),
    it: round(it * w(2)),
    studentServices: round(studentServices * w(9)),
    transport: round(transport * w(4)),
  };
}

/**
 * The ledger: one row per month from LEDGER_START to AS_OF.
 *
 *   { year, month,
 *     billed:    { tuition, registration, additional },   fees invoiced that month
 *     collected: { tuition, registration, additional },   payments received that month
 *     expenses:  { salaries, teaching, … } }              money spent that month
 */
function buildLedger() {
  const start = monthIndex(LEDGER_START);
  const end = monthIndex(AS_OF);
  const rows = [];
  for (let i = start; i <= end; i++) {
    const ym = fromIndex(i);
    rows.push({ ...ym, billed: billsFor(ym), collected: { tuition: 0, registration: 0, additional: 0 }, expenses: expensesFor(ym) });
  }
  // Spread each bill's payments over the following months; what a bill's
  // curve leaves unpaid becomes old arrears the month after it ends.
  const agedFrom = rows.map(() => ({ tuition: 0, registration: 0, additional: 0 }));
  rows.forEach((row, issued) => {
    const pace = PAYMENT_PACE[academicYearOfBill(row)];
    for (const { key } of FEE_CATEGORIES) {
      const bill = row.billed[key];
      if (!bill) continue;
      const curve = COLLECTION_CURVES[key];
      const paceFactor = pace?.[key] ?? 1;
      let paid = 0;
      curve.forEach((share, k) => {
        const target = rows[issued + k];
        if (!target) return;
        // Faster payers pay more early and less later, never more than the bill.
        const shaped = share * (k < 2 ? paceFactor : 2 - paceFactor);
        const amount = Math.min(round(bill * shaped * WOBBLE[(target.month + k) % 12]), bill - paid);
        target.collected[key] += amount;
        paid += amount;
      });
      if (rows[issued + curve.length]) agedFrom[issued + curve.length][key] += bill - paid;
    }
  });
  // Recover part of the old arrears every month.
  const aged = { ...OPENING_BALANCES };
  rows.forEach((row, i) => {
    for (const { key } of FEE_CATEGORIES) {
      aged[key] += agedFrom[i][key];
      const recovered = round(aged[key] * ARREARS_RECOVERY_PER_MONTH[key] * WOBBLE[(row.month + 6) % 12]);
      row.collected[key] += recovered;
      aged[key] -= recovered;
    }
  });
  return rows;
}

export const FINANCIAL_LEDGER = buildLedger();
