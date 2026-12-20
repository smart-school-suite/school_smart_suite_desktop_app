import { ClipboardCheck, Coins, Receipt, Wallet } from "lucide-react";
import { useSelector } from "react-redux";
import { formatNumber } from "../../utils/functions";
import { StatCards } from "../Dashboard/DashboardPanel";
import { useFinancialCards, useFinancialRevenue } from "../../hooks/dashboard/useDashboardData";
import { td } from "../../i18n/T";

const share = (part, whole) => (Number(whole) > 0 ? (Number(part) / Number(whole)) * 100 : 0);
const shareNote = (part, whole) => (Number(whole) > 0 ? td("{{percent}}% of revenue", { percent: share(part, whole).toFixed(1) }) : td("No revenue recorded yet"));

/** Financial headline figures: revenue, then the API's card-stats. */
function FinanceDashboardCard() {
  const cards = useFinancialCards();
  const revenueQuery = useFinancialRevenue();
  const currency = useSelector((state) => state.auth.user?.schoolDetails?.school?.country?.currency);
  const revenue = revenueQuery.data?.data?.revenue ?? 0;
  const stats = cards.data?.data ?? {};
  return (
    <StatCards
      isLoading={cards.isLoading || revenueQuery.isLoading}
      error={cards.error || revenueQuery.error}
      items={[
        { label: "Revenue", icon: Wallet, value: revenue, prefix: currency, decimals: 2, note: "Fees collected this year" },
        {
          label: "Additional Fees Paid",
          icon: Coins,
          value: stats.additional_fee,
          prefix: currency,
          meter: { percent: share(stats.additional_fee, revenue), color: "var(--primary-color-500)", label: "Share of revenue" },
          note: shareNote(stats.additional_fee, revenue),
        },
        {
          label: "Total Expenses",
          icon: Receipt,
          value: stats.school_expense,
          prefix: currency,
          meter: { percent: share(stats.school_expense, revenue), color: "var(--old-lace-400)", label: "Expenses against revenue" },
          note: Number(revenue) > 0 ? td("{{percent}}% of revenue spent", { percent: share(stats.school_expense, revenue).toFixed(1) }) : td("{{amount}} spent", { amount: formatNumber(stats.school_expense ?? 0) }),
        },
        {
          label: "Registration Fees Paid",
          icon: ClipboardCheck,
          value: stats.registration_fee,
          prefix: currency,
          meter: { percent: share(stats.registration_fee, revenue), color: "var(--fern-500)", label: "Share of revenue" },
          note: shareNote(stats.registration_fee, revenue),
        },
      ]}
    />
  );
}
export default FinanceDashboardCard;
