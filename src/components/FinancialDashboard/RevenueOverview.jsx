import NumberFlow from "@number-flow/react";
import { useMemo, useState } from "react";
import { LineChart, SegmentBar } from "../Charts";
import ChangeNote from "./ChangeNote";
import { FEE_STYLE, NEUTRAL_LINE, SECTION_IDS, formatPercent } from "./financeTheme";

/**
 * Section A, the anchor of the page: total revenue collected as one large
 * figure with its change, how the three fee sources make it up, and the
 * month-by-month collections (selected period shaded) against the same
 * months a year earlier.
 */
export default function RevenueOverview({ summary, money }) {
  const { revenue, period, trend, highlight } = summary;
  const [source, setSource] = useState(null);
  const against = period.previous?.label;

  const segments = revenue.bySource.map((s) => ({ key: s.key, label: s.label, value: s.amount, color: FEE_STYLE[s.key].color }));
  const chartSeries = useMemo(
    () => [
      { key: "revenue", label: "Collected", color: FEE_STYLE.tuition.color },
      { key: "revenueLastYear", label: "Same month, year before", color: NEUTRAL_LINE, dashed: true, area: false },
    ],
    []
  );
  const hasLastYear = trend.some((m) => m.revenueLastYear !== null);

  return (
    <section className="sss-fin-hero" aria-labelledby="fin-revenue-title" id={SECTION_IDS.revenue}>
      <div className="row g-4 align-items-stretch">
        <div className="col-12 col-lg-5 d-flex flex-column gap-3">
          <div className="d-flex flex-column gap-2">
            <span className="sss-fin-eyebrow" id="fin-revenue-title">
              Total revenue collected
            </span>
            <span className="sss-fin-hero__figure" aria-label={money.full(revenue.total)}>
              <span className="sss-fin-hero__currency" aria-hidden="true">
                {money.symbol}
              </span>
              <NumberFlow value={revenue.total} format={{ maximumFractionDigits: 0 }} aria-hidden="true" />
            </span>
            <ChangeNote change={revenue.change} against={against} />
            {revenue.previous !== null && (
              <span className="sss-fin-label">
                {money.full(revenue.previous)} collected in {against}
              </span>
            )}
          </div>

          <div className="d-flex flex-column gap-2 mt-auto">
            <div className="d-flex justify-content-between align-items-baseline">
              <span className="sss-fin-eyebrow">Where it came from</span>
              <span className="sss-fin-label">share of revenue</span>
            </div>
            <SegmentBar segments={segments} activeKey={source} onActiveKeyChange={setSource} formatValue={money.compact} ariaLabel="Revenue by fee type" height={12} />
            <ul className="list-unstyled m-0 d-flex flex-column">
              {revenue.bySource.map((s) => (
                <li key={s.key}>
                  <div
                    className={`sss-fin-source ${source === s.key ? "sss-fin-source--active" : ""}`}
                    onPointerEnter={() => setSource(s.key)}
                    onPointerLeave={() => setSource(null)}
                  >
                    <span className="sss-fin-dot" style={{ background: FEE_STYLE[s.key].color }} aria-hidden="true" />
                    <span className="sss-fin-source__name">{s.label}</span>
                    <span className="sss-fin-value">{money.compact(s.amount)}</span>
                    <span className="sss-fin-source__share">{formatPercent(s.share)}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="col-12 col-lg-7 d-flex flex-column gap-2">
          <div className="d-flex flex-wrap justify-content-between align-items-baseline gap-2">
            <div className="d-flex flex-column">
              <span className="sss-fin-chart-title">Collections month by month</span>
              <span className="sss-fin-label">Shaded: {period.label}</span>
            </div>
            <div className="d-flex gap-3">
              <span className="sss-fin-legend">
                <span className="sss-fin-legend__line" style={{ background: FEE_STYLE.tuition.color }} /> Collected
              </span>
              {hasLastYear && (
                <span className="sss-fin-legend">
                  <span className="sss-fin-legend__line sss-fin-legend__line--dashed" style={{ color: NEUTRAL_LINE }} /> Same month, year before
                </span>
              )}
            </div>
          </div>
          <LineChart
            data={trend}
            xKey="label"
            series={chartSeries}
            hiddenSeries={hasLastYear ? [] : ["revenueLastYear"]}
            height={236}
            legend={false}
            dots={false}
            yTicks={4}
            formatY={money.axis}
            formatValue={money.compact}
            formatX={(v) => String(v).split(" ")[0]}
            highlightRange={highlight}
            ariaLabel="Fees collected per month, with the same month a year before"
          />
        </div>
      </div>
    </section>
  );
}
