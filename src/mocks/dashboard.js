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

export const FINANCIAL_CARDS = {
  additional_fee: 3200000,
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

// Resits. Each resit is one student retaking one course; its fee is billed
// to the student and can be paid in parts, so paid_amount <= expected_amount.
const RESITS_BY_LEVEL = [
  // [resits, expected fees, paid fees]
  [34, 170000, 136000],
  [27, 135000, 99000],
  [18, 90000, 54000],
  [9, 45000, 36000],
];
export const FINANCIAL_RESITS_BY_LEVEL = LEVELS.map((level, index) => {
  const [total_resits, expected_amount, paid_amount] = RESITS_BY_LEVEL[index];
  return { ...level, total_resits, expected_amount, paid_amount };
});

/** Courses with the most resits this year, most first. */
export const FINANCIAL_TOP_RESIT_COURSES = [
  { course_id: "crs-mat201", course_code: "MAT201", course_title: "Linear Algebra", level: "200", total_resits: 14 },
  { course_id: "crs-csc305", course_code: "CSC305", course_title: "Data Structures", level: "300", total_resits: 11 },
  { course_id: "crs-phy210", course_code: "PHY210", course_title: "Electromagnetism", level: "200", total_resits: 9 },
  { course_id: "crs-sta220", course_code: "STA220", course_title: "Probability Theory", level: "200", total_resits: 7 },
  { course_id: "crs-acc410", course_code: "ACC410", course_title: "Cost Accounting", level: "400", total_resits: 6 },
];

/** Resit fees billed (expected) against paid, and how many students have settled them. */
export const FINANCIAL_RESIT_PAYMENTS = {
  expected_amount: RESITS_BY_LEVEL.reduce((sum, row) => sum + row[1], 0),
  paid_amount: RESITS_BY_LEVEL.reduce((sum, row) => sum + row[2], 0),
  total_resits: RESITS_BY_LEVEL.reduce((sum, row) => sum + row[0], 0),
  students_with_resits: 61,
  students_fully_paid: 41,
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
