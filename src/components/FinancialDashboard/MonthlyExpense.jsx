import { useGetMonthlySchoolExpense } from "../../hooks/financialAnalytics/useGetMonthlySchoolExpense";
import BarChart from "../chartcomponents/barChart";
import { CHART_HEIGHT, DashboardPanel, LegendDot, PanelError, PanelSkeleton } from "../Dashboard/DashboardPanel";

const TITLE = "School Expenses Over Months";

function MonthlyExpense() {
  const { data: monthlyExpense, isLoading, error } = useGetMonthlySchoolExpense(2025);
  if (isLoading) return <PanelSkeleton />;
  if (error) return <PanelError title={TITLE} />;
  return (
    <DashboardPanel
      title={TITLE}
      description="How school spending is spread across the months of the year."
      aside={<LegendDot color="#fd9d74" label="School expenses" />}
    >
      <div style={{ height: CHART_HEIGHT }}>
        <BarChart
          height="100%"
          config={{
            backgroundColor: "#ffe4d5",
            borderColor: "#fd9d74",
            labels: monthlyExpense?.data?.map((item) => item.month_short.toUpperCase()) || [],
            data: monthlyExpense?.data?.map((item) => item.expense_total) || [],
          }}
        />
      </div>
    </DashboardPanel>
  );
}
export default MonthlyExpense;
