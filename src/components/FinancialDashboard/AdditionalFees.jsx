import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { AlertTriangle } from "lucide-react";
import { LineChart, MicroProgress, SegmentBar, TrendBadge } from "../Charts";
import { DashboardPanel, PanelError, PanelSkeleton } from "../Dashboard/DashboardPanel";
import { useAdditionalFees } from "../../hooks/dashboard/useDashboardData";
import { summarizeAdditionalFees } from "../../utils/financial/additionalFees";
import { makeMoneyFormat } from "../../utils/financial/money";

const TITLE = "Additional Fees";

// App blue (utility.css --primary-color-*) for money in, red for money late.
const COLORS = {
  collected: "#0ea7e9", // --primary-color-500
  remaining: "var(--primary-color-100)",
  paid: "#0286c7", // --primary-color-600
  partial: "#7dd4fc", // --primary-color-300
  unpaid: "var(--sss-addfee-unpaid)", // iron, darker in dark mode
  previous: "#98a2b3",
};

const STUDENT_STATUS = [
  { key: "paid", label: "Paid", color: COLORS.paid },
  { key: "partial", label: "Partly paid", color: COLORS.partial },
  { key: "unpaid", label: "Not paid", color: COLORS.unpaid },
];

const percent = (value, digits = 1) => (value === null || value === undefined ? "—" : `${value.toFixed(digits)}%`);
const dayMonth = (iso) => {
  const date = iso ? new Date(`${iso}T00:00:00`) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : null;
};
const plural = (count, word) => `${count.toLocaleString("en-US")} ${word}${count === 1 ? "" : "s"}`;

/**
 * Additional fees at a glance: expected vs collected, outstanding and
 * overdue (headline figures), every fee category ranked by revenue with
 * its collection rate, student payment status and overdue amount, and
 * collection per month against last academic year.
 */
function AdditionalFees() {
  const { data, isLoading, error } = useAdditionalFees();
  const currency = useSelector((state) => state.auth.user?.schoolDetails?.school?.country?.currency);
  const darkMode = useSelector((state) => state.theme.darkMode);
  const money = useMemo(() => makeMoneyFormat(currency), [currency]);
  const fees = useMemo(() => summarizeAdditionalFees(data?.data), [data]);

  if (isLoading) return <PanelSkeleton height="30rem" />;
  if (error) return <PanelError title={TITLE} />;

  const asOf = dayMonth(fees.asOf);
  const description = [fees.academicYear && `Academic year ${fees.academicYear}`, asOf && `to ${asOf}`, `compared with the same point of ${fees.previousYear}`]
    .filter(Boolean)
    .join(" · ");

  if (fees.expected === 0 && fees.categories.length === 0) {
    return (
      <DashboardPanel title={TITLE} description="Fees charged on top of tuition: labs, exams, trips…">
        <div className="py-5 text-center font-size-sm text-iron-500">No additional fees have been billed this academic year yet.</div>
      </DashboardPanel>
    );
  }

  return (
    <DashboardPanel title={TITLE} description={description}>
      <div className={`sss-addfee ${darkMode ? "sss-addfee--dark" : ""}`}>
        <Headline fees={fees} money={money} />
        {fees.takeaway && (
          <p className="sss-addfee__takeaway">
            <AlertTriangle size={14} aria-hidden="true" />
            <span>
              <strong>{fees.takeaway.title}</strong> {fees.takeaway.text}
            </span>
          </p>
        )}
        <div className="row g-3">
          <div className="col-12 col-xl-8">
            <CategoryTable fees={fees} money={money} />
          </div>
          <div className="col-12 col-xl-4">
            <Trend fees={fees} money={money} darkMode={darkMode} />
          </div>
        </div>
      </div>
    </DashboardPanel>
  );
}
export default AdditionalFees;

/** Q1, Q2, Q6: expected vs collected, outstanding, overdue. */
function Headline({ fees, money }) {
  const against = `vs ${fees.previousYear}`;
  return (
    <div className="sss-addfee__kpis">
      <div className="sss-addfee__kpi">
        <span className="sss-addfee__kpi-label">Collected</span>
        <span className="sss-addfee__figure">{money.full(fees.collected)}</span>
        <span className="sss-addfee__muted">of {money.full(fees.expected)} expected</span>
        <MicroProgress
          value={fees.rate ?? 0}
          marker={fees.previousRate}
          color={COLORS.collected}
          label={`${percent(fees.rate)} of expected additional fees collected`}
          markerLabel={fees.previousRate !== null ? `${fees.previousYear} at the same point: ${percent(fees.previousRate)}` : undefined}
        />
        <span className="sss-addfee__kpi-foot">
          <span>
            <b>{percent(fees.rate)}</b> collected
          </span>
          {fees.rateChange !== null && <TrendBadge value={Number(fees.rateChange.toFixed(1))} suffix=" pts" decimals={1} label={against} />}
        </span>
      </div>

      <div className="sss-addfee__kpi">
        <span className="sss-addfee__kpi-label">Outstanding</span>
        <span className="sss-addfee__figure">{money.full(fees.outstanding)}</span>
        <span className="sss-addfee__muted">
          {fees.studentsOwing > 0 ? `owed by ${plural(fees.studentsOwing, "student")}` : "Nothing left to collect"}
        </span>
        <span className="sss-addfee__kpi-foot mt-auto">
          <span>
            <b>{percent(fees.expected > 0 ? (fees.outstanding / fees.expected) * 100 : null)}</b> of expected still to collect
          </span>
        </span>
      </div>

      <div className="sss-addfee__kpi sss-addfee__kpi--alert">
        <span className="sss-addfee__kpi-label">Overdue</span>
        <span className={`sss-addfee__figure ${fees.overdue > 0 ? "sss-addfee__figure--alert" : ""}`}>{money.full(fees.overdue)}</span>
        <span className="sss-addfee__muted">
          {fees.studentsOverdue > 0 ? `${plural(fees.studentsOverdue, "student")} missed a payment deadline` : "No missed deadlines"}
        </span>
        <span className="sss-addfee__kpi-foot mt-auto">
          <span>
            <b>{fees.feesPastDue}</b> of {fees.categories.length} fees past due
          </span>
          {fees.overdueChange !== null && (
            <TrendBadge value={Number(fees.overdueChange.toFixed(1))} goodWhen="down" decimals={1} label={`overdue amount ${against}`} />
          )}
        </span>
      </div>
    </div>
  );
}

/** Q3–Q6 per category: revenue (ranked), collection rate, student status, overdue. */
function CategoryTable({ fees, money }) {
  const [activeStatus, setActiveStatus] = useState(null);
  return (
    <div className="sss-addfee__table" role="table" aria-label="Additional fees by category, highest revenue first">
      <div className="sss-addfee__row sss-addfee__row--head" role="row">
        <span role="columnheader">Fee</span>
        <span role="columnheader">Collected of expected</span>
        <span role="columnheader" className="text-end">
          Rate
        </span>
        <span role="columnheader" className="sss-addfee__status-head">
          Students
          <span className="sss-addfee__legend" aria-hidden="true">
            {STUDENT_STATUS.map((status) => (
              <span key={status.key} className={activeStatus && activeStatus !== status.key ? "opacity-50" : ""}>
                <i style={{ background: status.color }} />
                {status.label}
              </span>
            ))}
          </span>
        </span>
        <span role="columnheader" className="text-end">
          Overdue
        </span>
      </div>

      {fees.categories.map((row) => {
        const due = dayMonth(row.dueDate);
        const lowRate = row.rate !== null && row.rate < 50;
        return (
          <div key={row.key} className="sss-addfee__row" role="row">
            <span role="cell" className="sss-addfee__fee">
              <span className="sss-addfee__fee-title" title={row.title}>
                {row.title}
              </span>
              <span className="sss-addfee__muted">
                {plural(row.students.total, "student")}
                {row.amount > 0 && ` · ${money.short(row.amount)} each`}
              </span>
            </span>

            <span role="cell" className="sss-addfee__money">
              <span className="sss-addfee__bar" style={{ width: `${Math.max(row.barWidth, 8)}%` }} title={`${money.full(row.collected)} of ${money.full(row.expected)}`}>
                <span style={{ width: `${Math.min(100, row.rate ?? 0)}%`, background: COLORS.collected }} />
              </span>
              <span className="sss-addfee__muted">
                <b>{money.compact(row.collected)}</b> of {money.short(row.expected)}
                <span className="sss-addfee__share" title="Share of all additional fee revenue">
                  {percent(row.shareOfCollected, 0)} of revenue
                </span>
              </span>
            </span>

            <span role="cell" className={`sss-addfee__rate ${lowRate ? "sss-addfee__rate--low" : ""}`}>
              {percent(row.rate, 0)}
            </span>

            <span role="cell" className="sss-addfee__students">
              <SegmentBar
                height={8}
                segments={STUDENT_STATUS.map((status) => ({ key: status.key, label: status.label, value: row.students[status.key], color: status.color }))}
                activeKey={activeStatus}
                onActiveKeyChange={setActiveStatus}
                formatValue={(value) => plural(value, "student")}
                ariaLabel={`${row.title} students`}
              />
              <span className="sss-addfee__counts">
                {STUDENT_STATUS.map((status) => (
                  <span key={status.key} title={status.label} className={activeStatus && activeStatus !== status.key ? "opacity-50" : ""}>
                    {row.students[status.key]}
                    <span className="sss-addfee__count-label"> {status.label.toLowerCase()}</span>
                  </span>
                ))}
              </span>
            </span>

            <span role="cell" className="sss-addfee__overdue">
              {row.overdue > 0 ? (
                <>
                  <b>{money.compact(row.overdue)}</b>
                  <span>{plural(row.overdueStudents, "student")} late</span>
                </>
              ) : (
                <span className="sss-addfee__muted">{due ? `Due ${due}` : "None"}</span>
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/** Q7: collected per month, this academic year against last. */
function Trend({ fees, money, darkMode }) {
  const data = useMemo(() => fees.monthly.map((row) => ({ month: row.month, current: row.current, previous: row.previous })), [fees.monthly]);
  const previousTotal = [...fees.monthly].reverse().find((row) => row.previous !== null)?.previous ?? null;
  const shortLabel = (label) => String(label).split(" ")[0];
  return (
    <div className="sss-addfee__trend">
      <div className="d-flex flex-column gap-1">
        <span className="sss-addfee__card-title">Collected so far, month by month</span>
        <span className="sss-addfee__muted">
          {money.compact(fees.collected)} so far
          {fees.collectedChange !== null && (
            <>
              {", "}
              <b className={fees.collectedChange >= 0 ? "sss-addfee__up" : "sss-addfee__down"}>
                {fees.collectedChange >= 0 ? "+" : "−"}
                {Math.abs(fees.collectedChange).toFixed(1)}%
              </b>{" "}
              on the same point of {fees.previousYear}
            </>
          )}
        </span>
      </div>
      {data.length > 0 ? (
        <div className={darkMode ? "sss-chart-card--dark" : ""} style={darkMode ? { background: "transparent" } : undefined}>
          <LineChart
            data={data}
            xKey="month"
            series={[
              { key: "current", label: fees.academicYear || "This year", color: COLORS.collected },
              { key: "previous", label: fees.previousYear, color: COLORS.previous, dashed: true, area: false },
            ]}
            height={292}
            formatX={shortLabel}
            formatValue={money.full}
            formatY={money.compact}
            referenceLines={fees.expected > 0 ? [{ y: fees.expected, label: `Expected ${money.compact(fees.expected)}`, color: "#0286c7" }] : []}
            ariaLabel="Additional fees collected so far, by month"
          />
        </div>
      ) : (
        <div className="py-5 text-center font-size-sm text-iron-500">No payments recorded yet.</div>
      )}
      {previousTotal !== null && (
        <span className="sss-addfee__muted">
          {fees.previousYear} ended at {money.compact(previousTotal)}.
        </span>
      )}
    </div>
  );
}
