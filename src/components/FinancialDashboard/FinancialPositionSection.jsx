import { useMemo, useState } from "react";
import { DivergingBarChart, MicroProgress, SegmentBar } from "../Charts";
import { monthLabel } from "../../utils/financial/periods";
import SectionHeader from "./SectionHeader";
import { FEE_STYLE, SECTION_IDS, SPEND_COLOR, formatPercent } from "./financeTheme";

/**
 * Section D: money collected against money spent in the period, what is
 * left after spending, and what students still owe. "Collected minus spent"
 * is a period result on recorded fees and expenses, not a cash or bank
 * balance, and is labelled that way.
 */
export default function FinancialPositionSection({ summary, money }) {
  const { position, outstanding, period, trend, highlight } = summary;
  const [owedKey, setOwedKey] = useState(null);
  const against = period.previous?.label;
  const max = Math.max(position.collected, position.spent) || 1;
  const surplus = position.net >= 0;

  const netData = useMemo(() => trend.map((m) => ({ label: m.label, net: m.net })), [trend]);
  const owedSegments = outstanding.byCategory.map((c) => ({ key: c.key, label: c.label, value: c.amount, color: FEE_STYLE[c.key].color }));

  return (
    <section className="sss-fin-section" id={SECTION_IDS.position} tabIndex={-1} aria-labelledby="fin-position-title">
      <SectionHeader
        id="fin-position-title"
        eyebrow="Are we covering our costs?"
        title="Financial position"
        description="Fees collected against school expenses for the period, and what students still owe."
      />
      <div className="row g-3">
        <div className="col-12 col-lg-5">
          <div className="sss-fin-card gap-3">
            <div className="d-flex flex-column gap-2">
              <span className="sss-fin-eyebrow">Collected vs spent · {period.label}</span>
              <CompareRow label="Fees collected" value={position.collected} max={max} color={FEE_STYLE.tuition.color} money={money} />
              <CompareRow label="Expenses paid" value={position.spent} max={max} color={SPEND_COLOR} money={money} />
            </div>

            <div className="sss-fin-net">
              <div className="d-flex flex-column gap-1">
                <span className="sss-fin-label" title="Fees collected less recorded school expenses in this period. Not a cash or bank balance.">
                  Collected minus spent
                </span>
                <span className={`sss-fin-figure ${surplus ? "" : "sss-fin-figure--negative"}`}>
                  {surplus ? "+" : "−"}
                  {money.full(Math.abs(position.net))}
                </span>
                {position.previousNet !== null && (
                  <span className="sss-fin-label">
                    {position.previousNet >= 0 ? "+" : "−"}
                    {money.compact(Math.abs(position.previousNet))} in {against}
                  </span>
                )}
              </div>
              <div className="d-flex flex-column gap-1 sss-fin-net__ratio">
                <span className="sss-fin-label">
                  Spent per {money.symbol} 100 collected
                </span>
                <span className="sss-fin-value">
                  {money.symbol} {position.spentPer100 === null ? "—" : position.spentPer100.toFixed(0)}
                </span>
                <MicroProgress
                  value={position.spentPer100 ?? 0}
                  color={SPEND_COLOR}
                  label={`Expenses were ${formatPercent(position.spentPer100, 0)} of fees collected`}
                />
              </div>
            </div>

            <hr className="sss-fin-divider" />

            <div className="d-flex flex-column gap-2">
              <div className="d-flex justify-content-between align-items-end gap-2">
                <div className="d-flex flex-column gap-1">
                  <span className="sss-fin-eyebrow">Outstanding student fees</span>
                  <span className="sss-fin-figure sss-fin-figure--sm" title={money.full(outstanding.total)}>
                    {money.full(outstanding.total)}
                  </span>
                </div>
                {outstanding.previous !== null && (
                  <span className="sss-fin-label text-end">
                    {money.compact(outstanding.previous)} owed at
                    <br />
                    the end of {monthLabel(period.previous.end, "year")}
                  </span>
                )}
              </div>
              <SegmentBar segments={owedSegments} activeKey={owedKey} onActiveKeyChange={setOwedKey} formatValue={money.compact} ariaLabel="Outstanding fees by type" />
              <div className="d-flex flex-wrap gap-3">
                {outstanding.byCategory.map((c) => (
                  <span
                    key={c.key}
                    className={`sss-fin-legend ${owedKey && owedKey !== c.key ? "opacity-50" : ""}`}
                    onPointerEnter={() => setOwedKey(c.key)}
                    onPointerLeave={() => setOwedKey(null)}
                  >
                    <span className="sss-fin-dot" style={{ background: FEE_STYLE[c.key].color }} aria-hidden="true" />
                    {FEE_STYLE[c.key].short} <b className="fw-semibold">{money.compact(c.amount)}</b>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-7">
          <div className="sss-fin-card">
            <div className="d-flex flex-wrap justify-content-between align-items-baseline gap-2">
              <div className="d-flex flex-column">
                <span className="sss-fin-card__title">Collected minus spent, month by month</span>
                <span className="sss-fin-label">
                  Shaded: {period.label}.{" "}
                  {position.monthsInDeficit
                    ? `${position.monthsInDeficit} of ${period.months} month${period.months > 1 ? "s" : ""} in ${period.label} spent more than was collected`
                    : `Every month of ${period.label} collected more than was spent`}
                </span>
              </div>
              <div className="d-flex gap-3">
                <span className="sss-fin-legend">
                  <span className="sss-fin-dot" style={{ background: "#14bfdc" }} aria-hidden="true" /> More collected
                </span>
                <span className="sss-fin-legend">
                  <span className="sss-fin-dot" style={{ background: "#f04438" }} aria-hidden="true" /> More spent
                </span>
              </div>
            </div>
            <DivergingBarChart
              data={netData}
              xKey="label"
              valueKey="net"
              label="Collected minus spent"
              negativeColor="#f04438"
              height={268}
              formatX={(v) => String(v).split(" ")[0]}
              formatValue={(v) => `${v >= 0 ? "+" : "−"}${money.compact(Math.abs(v))}`}
              formatY={money.axis}
              maxBarWidth={18}
              emphasis="dim"
              highlightRange={highlight}
              restingIndex={null}
              selectable={false}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function CompareRow({ label, value, max, color, money }) {
  return (
    <div className="sss-fin-compare">
      <div className="d-flex justify-content-between align-items-baseline">
        <span className="sss-fin-label">{label}</span>
        <span className="sss-fin-value" title={money.full(value)}>
          {money.compact(value)}
        </span>
      </div>
      <span className="sss-fin-compare__track" aria-hidden="true">
        <span style={{ width: `${(value / max) * 100}%`, background: color }} />
      </span>
    </div>
  );
}
