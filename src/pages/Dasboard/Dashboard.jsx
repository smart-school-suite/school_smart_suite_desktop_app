import FinanceDashboardCard from "../../components/FinancialDashboard/Card";
import MonthlyExpense from "../../components/FinancialDashboard/MonthlyExpense";
import SchoolExpenseCategory from "../../components/FinancialDashboard/SchoolExpenseCategory";
import TuitionFeeLevelBreakDown from "../../components/FinancialDashboard/TuitionFeeLevelBreakDown";
import ResitFees from "../../components/FinancialDashboard/ResitFees";
import TuitionFeePaymentRate from "../../components/FinancialDashboard/TuitionFeePaymentRate";

/** Financial analysis. */
function Dashboard() {
  return (
    <div className="d-flex flex-column gap-2 pb-2">
      <FinanceDashboardCard />
      <div className="row g-2">
        <div className="col-12 col-xl-8"><MonthlyExpense /></div>
        <div className="col-12 col-xl-4"><SchoolExpenseCategory /></div>
      </div>
      <div className="row g-2">
        <div className="col-12 col-xl-7"><TuitionFeeLevelBreakDown /></div>
        <div className="col-12 col-xl-5"><TuitionFeePaymentRate /></div>
      </div>
      <ResitFees />
    </div>
  );
}
export default Dashboard;
