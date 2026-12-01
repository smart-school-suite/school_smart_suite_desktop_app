import { Check, Minus } from "lucide-react";
import { formatLimit, formatMoney } from "../../utils/subscription/planDisplay";

/**
 * Every feature limit side by side. The current plan's column sits on grey,
 * the recommended one is outlined.
 *
 *   <PlanComparisonTable plans={insights.plans} />
 */
export default function PlanComparisonTable({ plans = [] }) {
  const features = [];
  const seen = new Set();
  plans.forEach((plan) =>
    plan.features.forEach((feature) => {
      if (!seen.has(feature.key)) {
        seen.add(feature.key);
        features.push(feature);
      }
    }),
  );

  const columnClass = (plan) =>
    plan.is_current ? "bl-compare__col--current" : plan.is_recommended ? "bl-compare__col--recommended" : "";

  return (
    <div className="bl-panel bl-table-wrap scroll-bar-sm">
      <table className="bl-table bl-compare">
        <caption className="visually-hidden">Feature limits by plan</caption>
        <thead>
          <tr>
            <th scope="col" style={{ minWidth: "12rem" }}>Feature</th>
            {plans.map((plan) => (
              <th key={plan.id} scope="col" className={columnClass(plan)} style={{ minWidth: "8.5rem" }}>
                <div className="bl-compare__plan">
                  <strong>{plan.name}</strong>
                  <span className="bl-num">{formatMoney(plan.price, plan.currency)} / yr</span>
                  <span style={{ minHeight: "1rem", color: "var(--iron-700)", fontWeight: 500 }}>
                    {plan.is_current ? "Current" : plan.is_recommended ? "Recommended" : ""}
                  </span>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {features.map((feature) => (
            <tr key={feature.key}>
              <th scope="row" className="fw-normal" title={feature.description} style={{ color: "var(--iron-700)" }}>
                {feature.name}
              </th>
              {plans.map((plan) => {
                const cell = plan.features.find((f) => f.key === feature.key);
                return (
                  <td key={plan.id} className={columnClass(plan)}>
                    <Cell feature={cell} />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Cell({ feature }) {
  if (!feature) return <Minus size={14} style={{ color: "var(--iron-400)" }} aria-label="Not available" />;
  if (feature.limit_type === "boolean") {
    return feature.value ? (
      <Check size={14} strokeWidth={2.5} style={{ color: "var(--iron-700)" }} aria-label="Included" />
    ) : (
      <Minus size={14} style={{ color: "var(--iron-400)" }} aria-label="Not included" />
    );
  }
  return formatLimit(feature);
}
