import { AlertTriangle, ArrowDownRight, ArrowUpRight, Info } from "lucide-react";

const TONE_ICON = { good: ArrowUpRight, bad: ArrowDownRight, watch: AlertTriangle, info: Info };

/**
 * A few observations worked out from the period's figures (see
 * deriveInsights). Each one jumps to the section that explains it.
 */
export default function FinancialHighlights({ insights }) {
  if (!insights.length) return null;
  const jump = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    el.focus({ preventScroll: true });
  };
  return (
    <section aria-label="What stands out" className="d-flex flex-column gap-2">
      <span className="sss-fin-eyebrow">What stands out</span>
      <div className="row g-3">
        {insights.map((insight) => {
          const Icon = TONE_ICON[insight.tone] ?? Info;
          // The arrows read the direction of the news for "good"/"bad"; flip them when a fall is the news.
          const DirIcon = insight.tone === "bad" && /up|rose|exceeded/i.test(insight.title) ? ArrowUpRight : Icon;
          return (
            <div key={insight.id} className={`col-12 col-md-6 ${insights.length > 3 ? "col-xxl-3" : "col-xl-4"}`}>
              <button type="button" className="sss-fin-insight" onClick={() => jump(insight.section)} title="Show the figures behind this">
                <span className={`sss-fin-insight__icon sss-fin-insight__icon--${insight.tone}`} aria-hidden="true">
                  <DirIcon size={15} strokeWidth={2.25} />
                </span>
                <span className="d-flex flex-column gap-1" style={{ minWidth: 0 }}>
                  <span className="sss-fin-insight__title">{insight.title}</span>
                  {insight.detail && <span className="sss-fin-insight__detail">{insight.detail}</span>}
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
