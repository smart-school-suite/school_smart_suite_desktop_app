import { useSelector } from "react-redux";
import { useGetCardStats } from "../../hooks/financialAnalytics/useGetCardStats";
import { AdditionalFeeIconFilled, ExpensesIconFilled, TuitionFeeIconFilled } from "../../icons/Icons";
import { StatCards } from "../Dashboard/DashboardPanel";

/** Headline financial figures (the API's card-stats: additional fees, expenses, registration fees). */
function FinanceDashboardCard() {
  const { data: cardStats, isLoading, error } = useGetCardStats(2025);
  const currency = useSelector((state) => state.auth.user?.schoolDetails?.school?.country?.currency);
  return (
    <StatCards
      isLoading={isLoading}
      error={error}
      items={[
        { label: "Additional Fees Paid", value: cardStats?.data?.additional_fee, prefix: currency, icon: <AdditionalFeeIconFilled /> },
        { label: "Total Expenses", value: cardStats?.data?.school_expense, prefix: currency, icon: <ExpensesIconFilled /> },
        { label: "Registration Fees Paid", value: cardStats?.data?.registration_fee, prefix: currency, icon: <TuitionFeeIconFilled /> },
      ]}
    />
  );
}
export default FinanceDashboardCard;
