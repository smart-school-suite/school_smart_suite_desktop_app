import { useMemo } from "react";
import { useSelector } from "react-redux";
import { DonutChart } from "../Charts";
import { CHART_HEIGHT, DashboardPanel, PanelError, PanelSkeleton } from "../Dashboard/DashboardPanel";
import { useExpensesByCategory } from "../../hooks/dashboard/useDashboardData";
import { td } from "../../i18n/T";

const TITLE = "School Expenses By Category";

/** "FCFA 7M" with the school's currency in front (works for any currency text, ISO or not). */
function compactMoney(currency) {
  const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
  return (value) => `${currency ? `${currency} ` : ""}${compact.format(value)}`;
}

function SchoolExpenseCategory() {
  const { data: schoolExpense, isLoading, error } = useExpensesByCategory();
  const currency = useSelector((state) => state.auth.user?.schoolDetails?.school?.country?.currency);
  const formatValue = useMemo(() => compactMoney(currency), [currency]);
  const categories = useMemo(
    () =>
      (Array.isArray(schoolExpense?.data) ? schoolExpense.data : []).map((item) => ({
        key: item.category_id ?? item.category_name,
        label: item.category_name,
        value: item.total_expense,
      })),
    [schoolExpense]
  );

  if (isLoading) return <PanelSkeleton />;
  if (error) return <PanelError title={TITLE} />;
  return (
    <DashboardPanel title={TITLE} description="How spending splits across expense categories.">
      <DonutChart
        data={categories}
        sort
        height={parseFloat(CHART_HEIGHT) * 16}
        labelWidth={104}
        centerLabel={td("Total spent")}
        formatValue={formatValue}
        emptyMessage={td("No expenses yet")}
        ariaLabel={td("School expenses by category")}
      />
    </DashboardPanel>
  );
}
export default SchoolExpenseCategory;
