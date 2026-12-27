import { Check, Crown, Sparkles, Star } from "lucide-react";
import { formatLimit, formatMoney, planGains } from "../../utils/subscription/planDisplay";
import { ACCENT_RING, Price, SOLID_BORDER, ironBorder, ironOutline } from "./BillingParts";
import { tr } from "../../i18n/T";

/**
 * Plan card for Settings → Subscription & Billing: equal-height, a grey
 * top section (name, description, price) over a white body, the current
 * plan marked by a white "Current plan" pill and the recommended one with a
 * primary border. The strongest gains over the current plan come first.
 *
 *   <BillingPlanCard plan={plan} currentPlan={current} cta={<button/>} details={<DrawerTrigger/>} />
 */
export default function BillingPlanCard({ plan, currentPlan, cta, details, maxFeatures = 5, focusKeys = [] }) {
  const tag = plan.is_current
    ? { icon: Check, label: "Current plan" }
    : plan.is_recommended
      ? { icon: Sparkles, label: "Recommended" }
      : plan.is_popular
        ? { icon: Star, label: "Popular" }
        : null;
  const TagIcon = tag?.icon;

  const gains = planGains(plan, maxFeatures, focusKeys);
  const showsGains = gains.some((feature) => feature.change === "up");
  const hidden = Math.max(0, (plan.features?.length ?? 0) - gains.length);
  // Chrome-style toolbar: the same grey top section on every card over a white body
  const top = "bg-iron-100";
  const border = plan.is_current
    ? "border-iron-300"
    : plan.is_recommended
      ? "border-primary-500"
      : "border-iron-200 hover-border-primary-200";

  return (
    <article
      className={`h-100 d-flex flex-column rounded-4 overflow-hidden bg-white transition-all ${border}`}
      style={{ ...SOLID_BORDER, ...ironBorder(200), ...(plan.is_recommended ? { boxShadow: `0 0 0 3px ${ACCENT_RING}` } : {}) }}
      aria-label={`${plan.name}${tag ? `, ${tag.label}` : ""}`}
    >
      <header className={`d-flex flex-column gap-3 px-3 pt-3 pb-2 border-bottom ${top}`}>
      <div className="d-flex flex-column gap-1">
        <div className="d-flex flex-row align-items-center justify-content-between gap-3">
          <span className="d-inline-flex align-items-center gap-2 font-size-md fw-semibold text-iron-800" style={{ minWidth: 0 }}>
            <span className="text-truncate">{plan.name}</span>
            {plan.max_plan && <Crown size={16} className="flex-shrink-0 text-iron-500" aria-label="Top plan" />}
          </span>
          {tag && (
            <span
              className={`d-inline-flex align-items-center gap-1 flex-shrink-0 text-nowrap ${
                plan.is_current
                  ? "bg-white rounded-pill px-2 py-1 fw-medium text-iron-800"
                  : plan.is_recommended
                    ? "fw-semibold text-primary-600"
                    : "fw-medium text-iron-600"
              }`}
              style={{ fontSize: "0.6875rem", lineHeight: 1.2, ...(plan.is_current ? ironOutline(200) : {}) }}
            >
              <TagIcon size={12} aria-hidden="true" />
              {tag.label}
            </span>
          )}
        </div>
        <span className="line-clamp-2 font-size-xs text-iron-500" style={{ minHeight: "2.5rem", lineHeight: 1.65 }} title={plan.description}>
          {plan.description}
        </span>
      </div>

      <div className="d-flex flex-column">
        <Price amount={formatMoney(plan.price)} currency={plan.currency} />
        <span className="font-size-xs text-iron-500">
          {plan.price_delta > 0
            ? `+${formatMoney(plan.price_delta, plan.currency)} a year over your plan`
            : `About ${formatMoney(plan.monthly_price, plan.currency)} a month`}
        </span>
      </div>
      </header>

      <div className="d-flex flex-column gap-3 flex-grow-1 p-3">
      <div className="d-flex flex-column gap-2">
        <span className="font-size-xs fw-medium text-iron-500">
          {showsGains && currentPlan ? `Everything in ${currentPlan.name}, plus` : "Includes"}
        </span>
        <ul className="list-unstyled m-0 d-flex flex-column gap-2">
          {gains.map((feature) => (
            <li key={feature.key} className="d-flex flex-row align-items-center gap-2 font-size-sm text-iron-700" style={{ minWidth: 0 }}>
              <Check size={14} strokeWidth={2.5} className="flex-shrink-0 text-fern-500" aria-hidden="true" />
              <span className="text-truncate" title={feature.description}>
                <strong className="fw-semibold text-iron-800">{formatLimit(feature)}</strong> {feature.name}
              </span>
              {feature.change === "up" && feature.multiplier > 1 && (
                <span className="ms-auto flex-shrink-0 font-size-xs fw-medium text-iron-500" title={tr("{{multiplier}} times your current limit", { multiplier: feature.multiplier })}>
                  {feature.multiplier}×
                </span>
              )}
            </li>
          ))}
        </ul>
        {hidden > 0 && (
          <span className="font-size-xs text-iron-500" style={{ paddingLeft: "1.375rem" }}>
            + {hidden} more {hidden === 1 ? "limit" : "limits"}
          </span>
        )}
      </div>

      <div className="mt-auto d-flex flex-column gap-2">
        {cta}
        {details && <div className="d-flex justify-content-center">{details}</div>}
      </div>
      </div>
    </article>
  );
}
