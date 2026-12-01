import { Check, Crown, Sparkles, Star } from "lucide-react";
import { formatLimit, formatMoney, planGains } from "../../utils/subscription/planDisplay";

/**
 * Plan card for Settings → Subscription & Billing: neutral, equal-height,
 * the current plan on a grey surface and the recommended one with a dark
 * border. The strongest gains over the current plan come first.
 *
 *   <BillingPlanCard plan={plan} currentPlan={current} cta={<button/>} details={<ModalButton/>} />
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

  return (
    <article
      className={`bl-panel bl-plan ${plan.is_current ? "bl-plan--current" : ""} ${plan.is_recommended ? "bl-plan--recommended" : ""}`}
      aria-label={`${plan.name}${tag ? `, ${tag.label}` : ""}`}
    >
      <div className="d-flex flex-column gap-1">
        <div className="bl-plan__head">
          <span className="bl-card-title d-inline-flex align-items-center gap-2" style={{ minWidth: 0 }}>
            <span className="text-truncate">{plan.name}</span>
            {plan.max_plan && <Crown size={14} className="flex-shrink-0" style={{ color: "var(--iron-500)" }} aria-label="Top plan" />}
          </span>
          {tag && (
            <span className="bl-plan__tag">
              <TagIcon size={12} aria-hidden="true" />
              {tag.label}
            </span>
          )}
        </div>
        <span className="bl-plan__desc" title={plan.description}>{plan.description}</span>
      </div>

      <div className="d-flex flex-column">
        <span className="bl-price">
          {formatMoney(plan.price)}
          <small>{plan.currency} / year</small>
        </span>
        <span className="bl-meta bl-num">
          {plan.price_delta > 0
            ? `+${formatMoney(plan.price_delta, plan.currency)} a year over your plan`
            : `About ${formatMoney(plan.monthly_price, plan.currency)} a month`}
        </span>
      </div>

      <hr className="bl-divider" />

      <div className="d-flex flex-column gap-2">
        <span className="bl-meta fw-medium">
          {showsGains && currentPlan ? `Everything in ${currentPlan.name}, plus` : "Includes"}
        </span>
        <ul className="bl-features">
          {gains.map((feature) => (
            <li key={feature.key} className="bl-feature">
              <Check size={14} strokeWidth={2.5} aria-hidden="true" />
              <span className="bl-feature__name" title={feature.description}>
                <strong className="bl-num">{formatLimit(feature)}</strong> {feature.name}
              </span>
              {feature.change === "up" && feature.multiplier > 1 && (
                <span className="bl-feature__x" title={`${feature.multiplier} times your current limit`}>
                  {feature.multiplier}×
                </span>
              )}
            </li>
          ))}
        </ul>
        {hidden > 0 && (
          <span className="bl-meta" style={{ paddingLeft: "1.375rem" }}>
            + {hidden} more {hidden === 1 ? "limit" : "limits"}
          </span>
        )}
      </div>

      <div className="bl-plan__foot">
        {cta}
        {details && <div className="d-flex justify-content-center">{details}</div>}
      </div>
    </article>
  );
}
