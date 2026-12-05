/**
 * Mock data for the dashboard while the analytics backend is being built.
 *
 * Each export has the shape of the `data` field the analytics endpoints
 * will return, so the hooks in hooks/dashboard/useDashboardData.js can swap
 * to real requests without touching the components.
 */

const LEVELS = [
  { level_id: "lvl-200", level: "200", level_name: "Level 200" },
  { level_id: "lvl-300", level: "300", level_name: "Level 300" },
  { level_id: "lvl-400", level: "400", level_name: "Level 400" },
  { level_id: "lvl-500", level: "500", level_name: "Level 500" },
];

// Financial figures live in mocks/financialLedger.js (Financial dashboard).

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
