import { X } from "lucide-react";
import { useMemo, useState } from "react";
import { useElementSize } from "../../hooks/common/useElementSize";
import { HatchedBarChart } from "../Charts";
import TrendBadge from "../Charts/core/TrendBadge";
import ChangeNote from "./ChangeNote";
import SectionHeader from "./SectionHeader";
import { SECTION_IDS, SPEND_COLOR, formatPercent } from "./financeTheme";

/**
 * Section C: how much was spent and where it went. The monthly trend on the
 * left follows the category picked in the list on the right (or all of
 * them); each category shows its amount, share and change.
 */
export default function ExpenditureSection({ summary, money }) {
  const { expenditure, period, trend, highlight } = summary;
  const [selected, setSelected] = useState(null);
  // The chart fills whatever height the card gets next to the category list.
  const [chartBox, { height: boxHeight }] = useElementSize();
  const against = period.previous?.label;
  const category = expenditure.byCategory.find((c) => c.key === selected) ?? null;

  const chartData = useMemo(
    () => trend.map((m) => ({ label: m.label, short: m.short, value: selected ? m.expenses[selected] : m.expenditure })),
    [trend, selected]
  );
  const figure = category ? category.amount : expenditure.total;
  const change = category ? category.change : expenditure.change;
  const top = expenditure.byCategory[0];

  return (
    <section className="sss-fin-section" id={SECTION_IDS.expenditure} tabIndex={-1} aria-labelledby="fin-expenditure-title">
      <SectionHeader
        id="fin-expenditure-title"
        eyebrow="Where is the money going?"
        title="Expenditure"
        description={`${top.label} took ${formatPercent(top.share, 0)} of spending in ${period.label}.`}
      />
      <div className="row g-3">
        <div className="col-12 col-lg-7 col-xxl-8">
          <div className="sss-fin-card">
            <div className="d-flex flex-wrap align-items-start justify-content-between gap-3">
              <div className="d-flex flex-column gap-1">
                <span className="sss-fin-eyebrow">{category ? category.label : "Total expenditure"}</span>
                <span className="sss-fin-figure sss-fin-figure--lg" title={money.full(figure)}>
                  {money.full(figure)}
                </span>
                <ChangeNote change={change} against={against} goodWhen="none" />
              </div>
              <div className="d-flex gap-4">
                <div className="d-flex flex-column align-items-end">
                  <span className="sss-fin-label">Monthly average</span>
                  <span className="sss-fin-value">{money.compact(figure / period.months)}</span>
                </div>
                {category && (
                  <div className="d-flex flex-column align-items-end">
                    <span className="sss-fin-label">Share of spending</span>
                    <span className="sss-fin-value">{formatPercent(category.share)}</span>
                  </div>
                )}
              </div>
            </div>
            <div ref={chartBox} className="sss-fin-fill">
              <div className="sss-fin-fill__inner">
            <HatchedBarChart
              key={selected ?? "all"}
              data={chartData}
              xKey="label"
              valueKey="value"
              label={category ? category.label : "Spent"}
              color={SPEND_COLOR}
              height={Math.max(220, Math.floor(boxHeight))}
              formatX={(v) => String(v).split(" ")[0]}
              formatTooltipX={(v) => v}
              formatValue={money.full}
              formatY={money.axis}
              restingIndex={chartData.length - 1}
              highlightRange={highlight}
            />
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-5 col-xxl-4">
          <div className="sss-fin-card">
            <div className="d-flex align-items-center justify-content-between gap-2">
              <span className="sss-fin-card__title">By category</span>
              {selected ? (
                <button type="button" className="sss-fin-link" onClick={() => setSelected(null)}>
                  <X size={13} aria-hidden="true" /> Show all
                </button>
              ) : (
                <span className="sss-fin-label">Pick one to see its trend</span>
              )}
            </div>
            <ul className="list-unstyled m-0 d-flex flex-column gap-1" aria-label="Spending by category">
              {expenditure.byCategory.map((c) => {
                const active = c.key === selected;
                return (
                  <li key={c.key}>
                    <button
                      type="button"
                      className={`sss-fin-cat ${active ? "sss-fin-cat--active" : ""}`}
                      aria-pressed={active}
                      onClick={() => setSelected(active ? null : c.key)}
                    >
                      <span className="sss-fin-cat__name">{c.label}</span>
                      <span className="sss-fin-cat__figures">
                        <span className="sss-fin-value">{money.compact(c.amount)}</span>
                        {c.change !== null && Math.abs(c.change) >= 0.5 ? (
                          <TrendBadge value={Number(c.change.toFixed(0))} goodWhen="none" decimals={0} label={`vs ${against}`} />
                        ) : (
                          <span className="sss-fin-cat__flat">{c.change === null ? "" : "steady"}</span>
                        )}
                      </span>
                      <span className="sss-fin-cat__bar" aria-hidden="true">
                        <span style={{ width: `${(c.amount / top.amount) * 100}%` }} />
                      </span>
                      <span className="sss-fin-cat__share">{formatPercent(c.share)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
