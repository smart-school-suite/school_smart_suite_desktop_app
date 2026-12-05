import { useMemo } from "react";
import { useSelector } from "react-redux";
import {
  AS_OF,
  EXPENSE_CATEGORIES,
  FEE_CATEGORIES,
  FINANCIAL_LEDGER,
  LEDGER_START,
  OPENING_BALANCES,
} from "../../mocks/financialLedger";
import { buildFinancialSummary, deriveInsights } from "../../utils/financial/financialSummary";
import { makeMoneyFormat } from "../../utils/financial/money";
import { resolvePeriod, selectableMonths } from "../../utils/financial/periods";

const LEDGER = {
  ledger: FINANCIAL_LEDGER,
  feeCategories: FEE_CATEGORIES,
  expenseCategories: EXPENSE_CATEGORIES,
  ledgerStart: LEDGER_START,
  openingBalances: OPENING_BALANCES,
};

/** The school's money formatter (its currency, "FCFA" for XAF). */
export function useMoneyFormat() {
  const currency = useSelector((state) => state.auth?.user?.schoolDetails?.school?.country?.currency) || "XAF";
  return useMemo(() => makeMoneyFormat(currency), [currency]);
}

/**
 * Everything the Financial dashboard shows for one period choice
 * ({ type: "month" | "semester" | "academicYear" | "financialYear" | "custom", from?, to? }).
 *
 * Works on the mock ledger in mocks/financialLedger.js, computed locally, so
 * changing the period is instant. When the analytics API exists, fetch the
 * same summary shape here (e.g. with useQuery keyed on the period) and keep
 * the components as they are.
 */
export function useFinancialDashboard(choice) {
  const money = useMoneyFormat();
  const { type, from, to } = choice;
  const period = useMemo(() => resolvePeriod({ type, from, to }, AS_OF, LEDGER_START), [type, from, to]);
  const summary = useMemo(() => buildFinancialSummary(LEDGER, period), [period]);
  const insights = useMemo(() => deriveInsights(summary, money), [summary, money]);
  const months = useMemo(() => selectableMonths(AS_OF, LEDGER_START), []);
  return { summary, insights, money, months, asOf: AS_OF };
}
