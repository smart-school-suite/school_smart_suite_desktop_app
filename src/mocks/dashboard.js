/**
 * Mock data for the dashboard while the analytics backend is being built.
 *
 * Each export has the shape of the `data` field the analytics endpoints
 * will return, so the hooks in hooks/dashboard/useDashboardData.js can swap
 * to real requests without touching the components.
 */

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const LEVELS = [
  { level_id: "lvl-200", level: "200", level_name: "Level 200" },
  { level_id: "lvl-300", level: "300", level_name: "Level 300" },
  { level_id: "lvl-400", level: "400", level_name: "Level 400" },
  { level_id: "lvl-500", level: "500", level_name: "Level 500" },
];

// ── Financial ────────────────────────────────────────────
export const FINANCIAL_REVENUE = { revenue: 48250000.5 };

// ── Additional fees (academic year 2026/27, to 6 Dec 2026) ──
// One row per fee category. Each student billed a fee has paid it in full,
// in part (`partial_paid_share` of it on average) or not at all. A fee is
// overdue once its due date has passed; then every student who hasn't paid
// in full has missed the deadline. Totals below are derived from these rows.
const ADDITIONAL_FEE_AS_OF = "2026-12-06";
const ADDITIONAL_FEE_ROWS = [
  { category_id: "afc-lab", title: "Laboratory & practicals", amount: 15000, due_date: "2026-10-31", paid: 102, partial: 18, unpaid: 20, partial_paid_share: 0.5 },
  { category_id: "afc-exam", title: "Exam & certification", amount: 10000, due_date: "2026-11-15", paid: 96, partial: 10, unpaid: 14, partial_paid_share: 0.4 },
  { category_id: "afc-ict", title: "ICT & computer lab", amount: 8000, due_date: "2026-12-20", paid: 52, partial: 12, unpaid: 26, partial_paid_share: 0.5 },
  { category_id: "afc-sports", title: "Sports & clubs", amount: 5000, due_date: "2026-11-30", paid: 30, partial: 6, unpaid: 44, partial_paid_share: 0.6 },
  { category_id: "afc-trip", title: "Field trip", amount: 12000, due_date: "2027-01-15", paid: 8, partial: 3, unpaid: 14, partial_paid_share: 0.5 },
];

const additionalFeeCategories = ADDITIONAL_FEE_ROWS.map(({ paid, partial, unpaid, partial_paid_share, ...row }) => {
  const studentsBilled = paid + partial + unpaid;
  const expected = row.amount * studentsBilled;
  const collected = row.amount * paid + Math.round(row.amount * partial_paid_share) * partial;
  const outstanding = expected - collected;
  const overdue = row.due_date < ADDITIONAL_FEE_AS_OF;
  return {
    ...row,
    students_billed: studentsBilled,
    paid_students: paid,
    partial_students: partial,
    unpaid_students: unpaid,
    expected,
    collected,
    outstanding,
    overdue_amount: overdue ? outstanding : 0,
    overdue_students: overdue ? partial + unpaid : 0,
  };
});

const sumOf = (key) => additionalFeeCategories.reduce((total, row) => total + row[key], 0);

// Collected per month of the academic year (Sep → Aug). This year's months
// add up to the categories' collected total; December is month to date.
const ADDITIONAL_FEE_MONTHS = ["sep", "oct", "nov", "dec", "jan", "feb", "mar", "apr", "may", "jun", "jul", "aug"];
const ADDITIONAL_FEE_THIS_YEAR = [1320000, 1050000, 760000];
const ADDITIONAL_FEE_LAST_YEAR = [1140000, 920000, 640000, 420000, 380000, 310000, 220000, 160000, 120000, 90000, 40000, 30000];

export const FINANCIAL_ADDITIONAL_FEES = (() => {
  const collected = sumOf("collected");
  const thisYear = [...ADDITIONAL_FEE_THIS_YEAR, collected - ADDITIONAL_FEE_THIS_YEAR.reduce((a, b) => a + b, 0)];
  return {
    academic_year: "2026/27",
    previous_academic_year: "2025/26",
    as_of: ADDITIONAL_FEE_AS_OF,
    summary: {
      expected: sumOf("expected"),
      collected,
      outstanding: sumOf("outstanding"),
      overdue_amount: sumOf("overdue_amount"),
      // Distinct students: one student can owe several fees.
      students_billed: 318,
      students_owing: 131,
      students_overdue: 86,
      // The same point (6 Dec) of last academic year.
      previous: { expected: 4450000, collected: 2990000, overdue_amount: 910000, students_overdue: 97 },
    },
    categories: additionalFeeCategories,
    monthly: ADDITIONAL_FEE_MONTHS.map((month, index) => ({
      month,
      current: index < thisYear.length ? thisYear[index] : null,
      previous: ADDITIONAL_FEE_LAST_YEAR[index],
    })),
  };
})();

export const FINANCIAL_CARDS = {
  additional_fee: FINANCIAL_ADDITIONAL_FEES.summary.collected,
  school_expense: 12750000,
  registration_fee: 5400000,
};

const MONTHLY_EXPENSES = [820, 950, 700, 1200, 1100, 900, 610, 500, 1400, 1300, 1000, 850];
export const FINANCIAL_MONTHLY_EXPENSES = MONTHS.map((month_short, index) => ({
  month_short,
  expense_total: MONTHLY_EXPENSES[index] * 1000,
}));

export const FINANCIAL_EXPENSES_BY_CATEGORY = [
  { category_name: "Salaries", total_expense: 7000000 },
  { category_name: "Utilities", total_expense: 2100000 },
  { category_name: "Supplies", total_expense: 1900000 },
  { category_name: "Maintenance", total_expense: 1750000 },
];

const TUITION_BY_LEVEL = [
  [9000000, 2000000],
  [8000000, 3000000],
  [7000000, 4000000],
  [6000000, 5000000],
];
export const FINANCIAL_TUITION_BY_LEVEL = LEVELS.map((level, index) => {
  const [paid, unpaid] = TUITION_BY_LEVEL[index];
  return {
    ...level,
    tuition_fee_paid: paid,
    tuition_fee_unpaid: unpaid,
    payment_rate: Math.round((paid / (paid + unpaid)) * 1000) / 10,
  };
});

/** `payment_rate` is the percentage of the tuition owed that has been paid. */
export const FINANCIAL_TUITION_PAYMENT_RATE = {
  paid_tuition_fee: 30000000,
  unpaid_tuition_fee: 14000000,
  payment_rate: 68.2,
};

// ── Operational ──────────────────────────────────────────
export const OPERATIONAL_CARDS = { total_department: 6, total_specialty: 18, total_hall: 24 };

export const OPERATIONAL_STUDENT_TOTAL = {
  enrolled_students: 1350,
  dropout_students: 32,
  current_students: 1318,
};

export const OPERATIONAL_REGISTRATION = {
  total_registered_students: 1350,
  breakdown: [
    { gender_id: "female", gender: "female", total: 702 },
    { gender_id: "male", gender: "male", total: 648 },
  ],
};

const REGISTERED_BY_LEVEL = [420, 380, 310, 240];
export const OPERATIONAL_REGISTRATION_BY_LEVEL = LEVELS.map((level, index) => ({
  level: level.level,
  registered_students: REGISTERED_BY_LEVEL[index],
}));

export const OPERATIONAL_DROPOUT_RATE = { dropout_rate: 2.4, student_dropout: 32, enrolled_students: 1350 };

const DROPOUTS_BY_LEVEL = [12, 9, 7, 4];
export const OPERATIONAL_DROPOUT_BY_LEVEL = LEVELS.map((level, index) => ({
  level_id: level.level_id,
  level_number: level.level,
  total_enrollment: REGISTERED_BY_LEVEL[index],
  total_dropout: DROPOUTS_BY_LEVEL[index],
  dropout_rate: Math.round((DROPOUTS_BY_LEVEL[index] / REGISTERED_BY_LEVEL[index]) * 1000) / 10,
}));

// ── Academic ─────────────────────────────────────────────
export const ACADEMIC_AVERAGE_GPA = { average_gpa: 3.12 };

export const ACADEMIC_CARDS = { total_evaluated_candidate: 1210, total_exams: 46, total_resits: 88 };
