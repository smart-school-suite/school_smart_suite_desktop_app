import { Check, Minus } from "lucide-react";
import { formatLimit, formatMoney } from "../../utils/subscription/planDisplay";
import { ACCENT_LINE, PANEL } from "./BillingParts";

const BASE = "px-2 py-2 border-bottom text-nowrap align-middle";
const CELL = `${BASE} text-center font-size-sm`;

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

  const column = (plan) =>
    plan.is_current
      ? { className: "bg-iron-50 billing-current-col", head: "bg-iron-200 billing-current-col" }
      : plan.is_recommended
        ? { style: { boxShadow: `inset 1px 0 0 ${ACCENT_LINE}, inset -1px 0 0 ${ACCENT_LINE}` } }
        : {};
  const sticky = `${BASE} position-sticky start-0 text-start bg-white`;

  return (
    <div className={`${PANEL} overflow-auto scroll-bar-sm`}>
      <table className="w-100 font-size-sm" style={{ borderCollapse: "separate", borderSpacing: 0 }}>
        <caption className="visually-hidden">Feature limits by plan</caption>
        <thead className="bg-transparent">
          <tr>
            <th scope="col" className={`${sticky} bg-iron-100 font-size-xs fw-medium text-iron-500`} style={{ minWidth: "12rem", zIndex: 1 }}>
              Feature
            </th>
            {plans.map((plan) => {
              const col = column(plan);
              return (
                <th key={plan.id} scope="col" className={`${CELL} ${col.head ?? "bg-iron-100"}`} style={{ minWidth: "8.5rem", ...col.style }}>
                  <div className="d-flex flex-column align-items-center gap-0-5">
                    <span className="font-size-sm fw-semibold text-iron-800">{plan.name}</span>
                    <span className="font-size-xs fw-normal text-iron-500">{formatMoney(plan.price, plan.currency)} / yr</span>
                    <span className={`font-size-xs fw-medium ${plan.is_recommended ? "text-primary-600" : "text-iron-700"}`} style={{ minHeight: "1rem" }}>
                      {plan.is_current ? "Current" : plan.is_recommended ? "Recommended" : ""}
                    </span>
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {features.map((feature, index) => {
            const edge = index === features.length - 1 ? "border-0" : "";
            return (
              <tr key={feature.key}>
                <th scope="row" className={`${sticky} ${edge} font-size-sm fw-normal text-iron-700`} style={{ zIndex: 1 }} title={feature.description}>
                  {feature.name}
                </th>
                {plans.map((plan) => {
                  const col = column(plan);
                  const cell = plan.features.find((f) => f.key === feature.key);
                  return (
                    <td
                      key={plan.id}
                      className={`${CELL} ${edge} ${col.className ?? ""} ${plan.is_recommended ? "fw-semibold text-iron-800" : "text-iron-700"}`}
                      style={col.style}
                    >
                      <Cell feature={cell} />
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Cell({ feature }) {
  if (!feature) return <Minus size={14} className="text-iron-400" aria-label="Not available" />;
  if (feature.limit_type === "boolean") {
    return feature.value ? (
      <Check size={14} strokeWidth={2.5} className="text-fern-500" aria-label="Included" />
    ) : (
      <Minus size={14} className="text-iron-400" aria-label="Not included" />
    );
  }
  return formatLimit(feature);
}
