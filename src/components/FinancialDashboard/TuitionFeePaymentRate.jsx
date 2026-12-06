import { useMemo } from "react";
import { useSelector } from "react-redux";
import { formatNumber } from "../../utils/functions";
import { GoalGauge } from "../Charts";
import { DashboardPanel, PanelError, PanelSkeleton } from "../Dashboard/DashboardPanel";
import { useTuitionPaymentRate } from "../../hooks/dashboard/useDashboardData";

const TITLE = "Tuition Fee Payment Rate";

/** True for an ISO 4217 code Intl can format ("XAF", "USD"); false for "FCFA", "" or undefined. */
function isIsoCurrency(code) {
  if (typeof code !== "string" || !/^[A-Z]{3}$/i.test(code)) return false;
  try {
    new Intl.NumberFormat("en-US", { style: "currency", currency: code });
    return true;
  } catch {
    return false;
  }
}

// App blue from utility.css (--primary-color-600 → --primary-color-500). The gauge blends
// colours in JS, so it needs the hex values rather than var(--…).
const GAUGE_BLUE = ["#0286c7", "#0ea7e9"];

const formatRate = (value) => `${Number(value).toFixed(1)}%`;

const toAmount = (value) => {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : 0;
};

/** Share of the tuition owed that has been paid, on a goal arc, with paid / owed / billed under it. */
function TuitionFeePaymentRate() {
  const { data: paymentRate, isLoading, error } = useTuitionPaymentRate();
  const currency = useSelector((state) => state.auth.user?.schoolDetails?.school?.country?.currency);
  const darkMode = useSelector((state) => state.theme.darkMode);
  const isoCurrency = isIsoCurrency(currency) ? currency.toUpperCase() : undefined;
  // "FCFA 30,000,000" for an ISO code; other values (or none) are written as a prefix.
  const money = useMemo(() => {
    if (isoCurrency) {
      const formatter = new Intl.NumberFormat(undefined, { style: "currency", currency: isoCurrency, currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 });
      return (value) => formatter.format(value);
    }
    return (value) => `${currency ? `${currency} ` : ""}${formatNumber(Math.round(value))}`;
  }, [isoCurrency, currency]);

  if (isLoading) return <PanelSkeleton />;
  if (error) return <PanelError title={TITLE} />;

  const paid = toAmount(paymentRate?.data?.paid_tuition_fee);
  const unpaid = toAmount(paymentRate?.data?.unpaid_tuition_fee);
  const owed = paid + unpaid;
  // payment_rate: percentage of the tuition owed that has been paid
  const apiRate = Number(paymentRate?.data?.payment_rate);
  const rate = Number.isFinite(apiRate) ? apiRate : owed > 0 ? (paid / owed) * 100 : 0;

  return (
    <DashboardPanel title={TITLE} description="How much of the tuition owed has been paid.">
      {owed === 0 ? (
        <div className="d-flex align-items-center justify-content-center h-100 py-5 text-center font-size-sm text-iron-500">
          No tuition has been billed this year yet.
        </div>
      ) : (
        <div className="d-flex flex-column gap-3 h-100">
          {/* sss-chart-card--dark switches the gauge's text and track to dark colours; the panel keeps its own background. */}
          <div
            className={`mx-auto w-100 ${darkMode ? "sss-chart-card--dark" : ""}`}
            style={{ maxWidth: "12rem", ...(darkMode && { background: "transparent", "--sss-chart-surface": "#111" }) }}
          >
            <GoalGauge
              value={Math.min(100, Math.max(0, rate))}
              goal={100}
              colors={GAUGE_BLUE}
              step={0.1}
              formatValue={formatRate}
              label="of tuition paid"
              reachedLabel="All tuition paid"
              ariaLabel={`Tuition paid: ${formatRate(rate)} of ${money(owed)}`}
            />
          </div>
          <div className="d-flex gap-2 mt-auto">
            <TuitionFigure color="var(--primary-color-500)" label="Paid" value={money(paid)} darkMode={darkMode} />
            <TuitionFigure color="var(--primary-color-200)" label="Still owed" value={money(unpaid)} darkMode={darkMode} />
            <TuitionFigure label="Total billed" value={money(owed)} darkMode={darkMode} />
          </div>
        </div>
      )}
    </DashboardPanel>
  );
}
export default TuitionFeePaymentRate;

function TuitionFigure({ color, label, value, darkMode }) {
  return (
    <div className={`d-flex flex-column gap-1 flex-fill rounded-3 px-3 py-2 ${darkMode ? "bg-iron-900" : "bg-iron-50"}`} style={{ minWidth: 0 }}>
      <span className="d-flex align-items-center gap-1 font-size-xs text-iron-500">
        {color && <span className="rounded-circle flex-shrink-0" style={{ width: 8, height: 8, background: color }} aria-hidden="true" />}
        {label}
      </span>
      <span className={`fw-semibold font-size-sm text-truncate ${darkMode ? "text-iron-100" : "text-iron-800"}`} title={value}>
        {value}
      </span>
    </div>
  );
}
