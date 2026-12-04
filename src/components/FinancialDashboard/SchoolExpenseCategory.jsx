import { useGetSchoolExpenseTotalByCategory } from "../../hooks/financialAnalytics/useGetSchoolExpenseCategory";
import DoughnutChart from "../chartcomponents/DoughnutChart";
import { CHART_HEIGHT, DashboardPanel, PanelError, PanelSkeleton } from "../Dashboard/DashboardPanel";

const TITLE = "School Expenses By Category";

function SchoolExpenseCategory() {
  const { data: schoolExpense, isLoading, error } = useGetSchoolExpenseTotalByCategory(2025);
  if (isLoading) return <PanelSkeleton />;
  if (error) return <PanelError title={TITLE} />;
  return (
    <DashboardPanel title={TITLE} description="How spending splits across expense categories.">
      <div style={{ height: CHART_HEIGHT }}>
        <DoughnutChart
          height="100%"
          compData={schoolExpense?.data?.map((item) => item.total_expense) || []}
          labels={schoolExpense?.data?.map((item) => item.category_name) || []}
          label={TITLE}
        />
      </div>
    </DashboardPanel>
  );
}
export default SchoolExpenseCategory;
