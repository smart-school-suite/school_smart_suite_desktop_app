export const settingRoutes = [
  "/settings/general-settings",
  "/settings/display",
  "/settings/updates",
  "/settings/profile",
  "/settings/security",
  "/settings/help",
  "/settings/app-settings",
  "/settings/subscription",
  "/settings/school-branch",
  "/settings/school",
];

export const promotionRoutes = [
  "/promotion-runs",
  "/promotion-student-record",
  "/alumni",
  "/graduation-record",
  "/graduation-batch"
];

export const teacherRoutes = [
  "/teacher",
  "/teacher-course",
  "/teacher-specialty",
  "/teacher-availability",
];

export const courseRoutes = [
  "/courses",
  "/joint-course",
  "/joint-course-timetable",
];
export const hallRoutes = ["/hall", "/specialty-hall"];

export const adminRoutes = [
  "/school-admins",
  "/departments",
  "/specialties",
  ...teacherRoutes,
  ...hallRoutes,
];

export const academicRoutes = [
  "/time-table",
  "/semesters",
  "/grades-configuration",
  "/academic-year",
  ...courseRoutes,
  ...promotionRoutes,
];

export const examRoutes = [
  "/exam",
  "/exam-candidate",
  "/exam-timetable",
  "/exam/joint-course-timetable",
  "/exam-result",
  "/exam-invigilator",
  "/exam-timetable/arrangement"
];

export const resitRoutes = [
  "/resit-candidate",
  "/resit-exams",
  "/resit-timetable",
  "/resit/joint-course-timetable",
  "/student-resit",
  "/resit-invigilator",
  "/resit-result",
];

export const StudentRoutes = [
  "/students",
  "/parents",
  "/student-batches",
  "/studentDropout",
  "/student-transfers",
];

export const electionRoutes = [
  "/elections",
  "/election-history",
  "/election-application",
  "/election-candidates",
  "/election-roles",
  "/election-type",
  "/election-office-holders",
];

export const eventRoutes = [
  "/events",
  "/event-tags",
  "/event-categories",
  "/schedule-event",
  "/expired-event",
  "/draft-event",
  "/active-event",
];

export const announcementRoutes = [
  "/all-announcement",
  "/draft-announcement",
  "/announcement-category",
  "/active-announcement",
  "/scheduled-announcement",
];

export const dashboardRoutes = [
  "/",
  "/academic-analysis",
  "/operational-analysis",
];

export const activationCodeRoutes = [
  "/activation-code",
  "/activation-code/student",
  "/activation-code/teacher",
  "/activation-code/usage",
  "/activation-code/transactions",
];

export const additionalFeeRoutes = [
  "/additional-fees",
  "/additionalfee-transactions",
  "/additional-fee/student-billing",
  "/additional-fee/category",
];

export const schoolExpenseRoutes = [
  "/school-expense-category",
  "/school-expenses",
];

export const registrationFeeRoutes = [
  "/registration-fees",
  "/registrationfee-transactions",
];

export const tuitionFeeRoutes = [
  "/fee-payments",
  "/fee-payment-transactions",
  "/fee-payment-schedule",
];

export const resitFeeRoutes = ["/resit-payments", "/resitfee-transaction"];

export const financialRoutes = [
  ...resitFeeRoutes,
  ...tuitionFeeRoutes,
  ...registrationFeeRoutes,
  ...schoolExpenseRoutes,
  ...additionalFeeRoutes,
];
export const schoolActivities = [
  ...announcementRoutes,
  ...electionRoutes,
  ...eventRoutes,
];
