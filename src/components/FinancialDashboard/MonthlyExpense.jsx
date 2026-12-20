import { useMemo } from "react";
import { useSelector } from "react-redux";
import { LineChart } from "../Charts";
import { CHART_HEIGHT, DashboardPanel, LegendDot, PanelError, PanelSkeleton } from "../Dashboard/DashboardPanel";
import { useMonthlyExpenses } from "../../hooks/dashboard/useDashboardData";
import { td } from "../../i18n/T";

const TITLE = "School Expenses Over Months";
// Light shade of the app blue (utility.css --primary-color-400).
const LINE_COLOR = "#38bff8";

const grouped = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

function MonthlyExpense() {
  const { data: monthlyExpense, isLoading, error } = useMonthlyExpenses();
  const currency = useSelector((state) => state.auth.user?.schoolDetails?.school?.country?.currency);
  const darkMode = useSelector((state) => state.theme.darkMode);

  // "XAF 1,200,000" in the tooltip, "XAF 1.2M" on the axis; any currency text works.
  const money = useMemo(() => {
    const prefix = currency ? `${currency} ` : "";
    return {
      full: (value) => (Number.isFinite(value) ? `${prefix}${grouped.format(value)}` : "—"),
      axis: (value) => (Number.isFinite(value) ? `${prefix}${compact.format(value)}` : "—"),
    };
  }, [currency]);

  const rows = useMemo(
    () =>
      (Array.isArray(monthlyExpense?.data) ? monthlyExpense.data : []).map((item) => {
        const month = String(item?.month_short ?? "");
        const amount = Number(item?.expense_total);
        return { month: month.charAt(0).toUpperCase() + month.slice(1), expenses: Number.isFinite(amount) ? amount : null };
      }),
    [monthlyExpense]
  );
  const values = rows.map((row) => row.expenses).filter((value) => value !== null);
  const average = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;

  if (isLoading) return <PanelSkeleton />;
  if (error) return <PanelError title={TITLE} />;
  return (
    <DashboardPanel
      title={TITLE}
      description="How school spending is spread across the months of the year."
      aside={
        <div className="d-flex flex-column align-items-end gap-1">
          <LegendDot color={LINE_COLOR} label="School expenses" />
          {average !== null && (
            <span className="d-inline-flex align-items-center gap-1 font-size-xs text-iron-500">
              <span aria-hidden="true" style={{ width: 12, borderTop: "1.5px dashed #0286c7" }} />
              {td("Average {{amount}} / month", { amount: money.axis(average) })}
            </span>
          )}
        </div>
      }
    >
      {/* sss-chart-card--dark gives the chart its dark text and grid; the panel keeps its own background. */}
      <div className={darkMode ? "sss-chart-card--dark" : ""} style={darkMode ? { background: "transparent" } : undefined}>
        <LineChart
          data={rows}
          xKey="month"
          series={[{ key: "expenses", label: td("School expenses"), color: LINE_COLOR }]}
          height={parseFloat(CHART_HEIGHT) * 16 + 44}
          legend={false}
          formatValue={money.full}
          formatY={money.axis}
          referenceLines={average !== null ? [{ y: average, color: "#0286c7" }] : []}
          tooltipVariant="card"
          activeDot="ring"
          emptyText={td("No expenses recorded this year yet")}
          ariaLabel={td("School expenses per month")}
        />
      </div>
    </DashboardPanel>
  );
}
export default MonthlyExpense;
