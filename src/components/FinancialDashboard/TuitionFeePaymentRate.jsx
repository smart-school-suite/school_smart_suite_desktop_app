import { useSelector } from "react-redux";
import { useGetTuitionFeePaymentRate } from "../../hooks/financialAnalytics/useGetTuitionFeePaymentRate";
import { formatNumber } from "../../utils/functions";
import GuageChart from "../chartcomponents/GuageChart";
import { DashboardPanel, PanelError, PanelSkeleton } from "../Dashboard/DashboardPanel";

const TITLE = "Tuition Fee Payment Rate";

function TuitionFeePaymentRate() {
  const { data: paymentRate, isLoading, error } = useGetTuitionFeePaymentRate(2025);
  const currency = useSelector((state) => state.auth.user?.schoolDetails?.school?.country?.currency);
  if (isLoading) return <PanelSkeleton />;
  if (error) return <PanelError title={TITLE} />;
  // kept as before: the dashboard has always shown payment_rate - 100
  const rate = (paymentRate?.data?.payment_rate ?? 0) - 100;
  return (
    <DashboardPanel title={TITLE} description="How much of the tuition owed has been paid.">
      <div className="d-flex flex-column gap-2 h-100">
        <div className="mx-auto w-100" style={{ maxWidth: "22rem" }}>
          <GuageChart value={rate} colors={["#f57779", "#ffe60d", "#58d073"]} />
        </div>
        <div className="d-flex flex-column gap-1 mt-auto">
          <div className="d-flex flex-row align-items-center justify-content-between font-size-sm">
            <span className="text-iron-600">Payment progress</span>
            <span className="fw-semibold text-iron-800">{rate.toFixed(2)}%</span>
          </div>
          <div className="bg-iron-100 rounded-pill overflow-hidden" style={{ height: "0.375rem" }}>
            <div className="h-100 rounded-pill bg-fern-500" style={{ width: `${Math.min(100, Math.max(0, rate))}%` }} />
          </div>
          <span className="font-size-xs text-iron-500">
            {formatNumber(paymentRate?.data?.unpaid_tuition_fee)} {currency} / {formatNumber(paymentRate?.data?.paid_tuition_fee)}
          </span>
        </div>
      </div>
    </DashboardPanel>
  );
}
export default TuitionFeePaymentRate;
