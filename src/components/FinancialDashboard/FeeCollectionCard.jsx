import { TableProperties } from "lucide-react";
import { MicroProgress, MiniBars, Sparkline } from "../Charts";
import Popover from "../Popover/Popover";
import TrendBadge from "../Charts/core/TrendBadge";
import { FEE_STYLE, formatPercent } from "./financeTheme";

/**
 * One fee type's collection: amount collected and its change, the
 * collection rate as a bar (tick = the comparison period's rate), expected
 * and outstanding, and the monthly collections as a micro chart. `chart`
 * picks the micro chart that suits the fee's rhythm: "area" for a steady
 * flow (tuition), "bars" for a seasonal one (registration), "line".
 */
export default function FeeCollectionCard({ fee, money, against, highlight, chart = "area", featured = false }) {
  const style = FEE_STYLE[fee.key];
  const Icon = style.icon;
  const prevRate = fee.previous?.rate ?? null;
  const microProps = {
    data: fee.monthly,
    color: style.color,
    highlight,
    height: 46,
    formatValue: money.compact,
    ariaLabel: `${fee.label} collected per month`,
  };

  return (
    <article className={`sss-fin-card sss-fin-fee ${featured ? "sss-fin-fee--featured" : ""}`} aria-label={fee.label}>
      <header className="d-flex align-items-center gap-2">
        <span className="sss-fin-icon" style={{ background: style.tint, color: style.color }} aria-hidden="true">
          <Icon size={16} strokeWidth={2} />
        </span>
        <span className="sss-fin-card__title">{fee.label}</span>
        <Popover
          placement="bottom-end"
          ariaLabel={`${fee.label}: month by month`}
          triggerClassName="sss-fin-link ms-auto"
          trigger={
            <>
              <TableProperties size={13} aria-hidden="true" /> Months
            </>
          }
        >
          <MonthlyDetail fee={fee} money={money} />
        </Popover>
      </header>

      <div className="d-flex align-items-end justify-content-between gap-3">
        <div className="d-flex flex-column gap-1" style={{ minWidth: 0 }}>
          <span className="sss-fin-label">Collected</span>
          <span className="sss-fin-figure" title={money.full(fee.collected)}>
            {money.compact(fee.collected)}
          </span>
        </div>
        {fee.change !== null && <TrendBadge value={Number(fee.change.toFixed(1))} decimals={1} label={`collected vs ${against}`} />}
      </div>

      <div className="d-flex flex-column gap-2">
        <div className="d-flex justify-content-between align-items-baseline">
          <span className="sss-fin-rate" style={{ color: style.color }}>
            {formatPercent(fee.rate)}
            <span className="sss-fin-label ms-1">collection rate</span>
          </span>
          {fee.rateChange !== null && (
            <span className={`sss-fin-points ${fee.rateChange >= 0 ? "sss-fin-points--up" : "sss-fin-points--down"}`} title={`Change in collection rate vs ${against}`}>
              {fee.rateChange >= 0 ? "+" : "−"}
              {Math.abs(fee.rateChange).toFixed(1)} pts
            </span>
          )}
        </div>
        <MicroProgress
          value={fee.rate}
          marker={prevRate}
          color={style.color}
          label={`${fee.label}: ${formatPercent(fee.rate)} of the amount expected was collected`}
          markerLabel={prevRate !== null ? `${against}: ${formatPercent(prevRate)}` : undefined}
        />
      </div>

      <dl className="sss-fin-stat-grid">
        <div>
          <dt className="sss-fin-label" title="Owed at the start of the period plus billed during it">
            Expected
          </dt>
          <dd className="sss-fin-value" title={money.full(fee.expected)}>
            {money.compact(fee.expected)}
          </dd>
        </div>
        <div>
          <dt className="sss-fin-label" title="Still owed at the end of the period">
            Outstanding
          </dt>
          <dd className="sss-fin-value" title={money.full(fee.outstanding)}>
            {money.compact(fee.outstanding)}
          </dd>
        </div>
      </dl>

      <div className="sss-fin-fee__trend">
        <span className="sss-fin-label">
          Collected per month · {fee.monthly[0]?.short} – {fee.monthly[fee.monthly.length - 1]?.label}
        </span>
        {chart === "bars" ? <MiniBars {...microProps} /> : <Sparkline {...microProps} area={chart === "area"} />}
      </div>
    </article>
  );
}

function MonthlyDetail({ fee, money }) {
  return (
    <div className="sss-fin-detail">
      <span className="fw-semibold font-size-sm">{fee.label}, month by month</span>
      <table className="sss-fin-table">
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col">Billed</th>
            <th scope="col">Collected</th>
            <th scope="col">Owed at month end</th>
          </tr>
        </thead>
        <tbody>
          <tr className="sss-fin-table__muted">
            <th scope="row">Owed at start</th>
            <td>—</td>
            <td>—</td>
            <td>{money.compact(fee.opening)}</td>
          </tr>
          {fee.detail.map((m) => (
            <tr key={m.label}>
              <th scope="row">{m.label}</th>
              <td>{m.billed ? money.compact(m.billed) : "—"}</td>
              <td>{money.compact(m.collected)}</td>
              <td>{money.compact(m.owedAtEnd)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
