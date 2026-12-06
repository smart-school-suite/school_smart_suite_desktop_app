import { useQuery } from "@tanstack/react-query";
import * as mock from "../../mocks/dashboard";

/**
 * Dashboard data hooks. They serve the mock data in mocks/dashboard.js
 * until the analytics backend exists; each returns the same shape a request
 * did ({ data: ... } inside React Query's `data`), so moving one to a real
 * endpoint only means changing its queryFn.
 */
const MOCK_DELAY_MS = 250;

const useMockQuery = (key, data) =>
  useQuery({
    queryKey: ["dashboard", ...key],
    queryFn: () => new Promise((resolve) => setTimeout(() => resolve({ data }), MOCK_DELAY_MS)),
    staleTime: Infinity,
  });

// Financial
export const useFinancialRevenue = () => useMockQuery(["financial", "revenue"], mock.FINANCIAL_REVENUE);
export const useFinancialCards = () => useMockQuery(["financial", "cards"], mock.FINANCIAL_CARDS);
export const useMonthlyExpenses = () => useMockQuery(["financial", "monthly-expenses"], mock.FINANCIAL_MONTHLY_EXPENSES);
export const useExpensesByCategory = () => useMockQuery(["financial", "expenses-by-category"], mock.FINANCIAL_EXPENSES_BY_CATEGORY);
export const useTuitionByLevel = () => useMockQuery(["financial", "tuition-by-level"], mock.FINANCIAL_TUITION_BY_LEVEL);
export const useTuitionPaymentRate = () => useMockQuery(["financial", "tuition-payment-rate"], mock.FINANCIAL_TUITION_PAYMENT_RATE);
export const useResitsByLevel = () => useMockQuery(["financial", "resits-by-level"], mock.FINANCIAL_RESITS_BY_LEVEL);
export const useTopResitCourses = () => useMockQuery(["financial", "top-resit-courses"], mock.FINANCIAL_TOP_RESIT_COURSES);
export const useResitPayments = () => useMockQuery(["financial", "resit-payments"], mock.FINANCIAL_RESIT_PAYMENTS);

// Operational
export const useOperationalCards = () => useMockQuery(["operational", "cards"], mock.OPERATIONAL_CARDS);
export const useStudentTotal = () => useMockQuery(["operational", "student-total"], mock.OPERATIONAL_STUDENT_TOTAL);
export const useStudentRegistration = () => useMockQuery(["operational", "registration"], mock.OPERATIONAL_REGISTRATION);
export const useRegistrationByLevel = () => useMockQuery(["operational", "registration-by-level"], mock.OPERATIONAL_REGISTRATION_BY_LEVEL);
export const useDropoutRate = () => useMockQuery(["operational", "dropout-rate"], mock.OPERATIONAL_DROPOUT_RATE);
export const useDropoutByLevel = () => useMockQuery(["operational", "dropout-by-level"], mock.OPERATIONAL_DROPOUT_BY_LEVEL);

// Academic
export const useAverageGpa = () => useMockQuery(["academic", "average-gpa"], mock.ACADEMIC_AVERAGE_GPA);
export const useAcademicCards = () => useMockQuery(["academic", "cards"], mock.ACADEMIC_CARDS);
