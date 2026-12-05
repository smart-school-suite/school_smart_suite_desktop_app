import { useState } from "react";
import { useDarkMode } from "../../hooks/common/useDarkMode";
import { useFinancialDashboard } from "../../hooks/dashboard/useFinancialDashboard";
import { monthLabel } from "../../utils/financial/periods";
import ExpenditureSection from "../../components/FinancialDashboard/ExpenditureSection";
import FeeCollectionSection from "../../components/FinancialDashboard/FeeCollectionSection";
import FinancialHighlights from "../../components/FinancialDashboard/FinancialHighlights";
import FinancialPositionSection from "../../components/FinancialDashboard/FinancialPositionSection";
import PeriodPicker from "../../components/FinancialDashboard/PeriodPicker";
import RevenueOverview from "../../components/FinancialDashboard/RevenueOverview";

/**
 * Financial analysis: revenue overview, what stands out, fee collection,
 * expenditure and financial position, all for one reporting period.
 * Figures come from the mock ledger (see hooks/dashboard/useFinancialDashboard).
 */
function Dashboard() {
  const dark = useDarkMode();
  const [choice, setChoice] = useState({ type: "semester" });
  const { summary, insights, money, months, asOf } = useFinancialDashboard(choice);
  const { period } = summary;

  return (
    <div className={`sss-fin ${dark ? "sss-fin--dark sss-chart-card--dark" : ""}`}>
      <header className="sss-fin-toolbar">
        <div className="d-flex flex-column gap-1" style={{ minWidth: 0 }}>
          <div className="d-flex align-items-center flex-wrap gap-2">
            <h1 className="sss-fin-title">{period.name}</h1>
            <span className="sss-fin-badge" title="The analytics engine isn't connected yet: these are sample figures.">
              Sample data
            </span>
          </div>
          <span className="sss-fin-subtitle" aria-live="polite">
            {period.label}
            {period.toDate && ` · to ${asOf.day} ${monthLabel(period.end, "year")}`}
            {period.previous ? ` · compared with ${period.previous.label} (${period.compareNote})` : " · no earlier period to compare with"}
          </span>
        </div>
        <PeriodPicker value={choice} onChange={setChoice} months={months} />
      </header>

      <RevenueOverview summary={summary} money={money} />
      <FinancialHighlights insights={insights} />
      <FeeCollectionSection summary={summary} money={money} />
      <ExpenditureSection summary={summary} money={money} />
      <FinancialPositionSection summary={summary} money={money} />
    </div>
  );
}
export default Dashboard;
