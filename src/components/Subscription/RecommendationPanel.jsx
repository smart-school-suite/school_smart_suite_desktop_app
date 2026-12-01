import { ArrowRight, Lightbulb } from "lucide-react";
import { RECOMMENDATION_LOOK, formatDate, formatLimit, formatMoney } from "../../utils/subscription/planDisplay";
import { MeterRow } from "./UsageMeter";

/**
 * The plan we recommend and why: an explanation with the features that drive
 * it on the left, the plan, its price and the actions on the right.
 *
 *   <RecommendationPanel recommendation={rec} subscription={sub} actions={<button/>} />
 */
export default function RecommendationPanel({ recommendation, subscription, actions }) {
  if (!recommendation) return null;

  const look = RECOMMENDATION_LOOK[recommendation.type] ?? RECOMMENDATION_LOOK.stay;
  const plan = recommendation.plan;
  const reasons = (recommendation.reasons ?? []).slice(0, 3);
  const showPeriod = ["renew", "stay"].includes(recommendation.type) && subscription?.elapsed_percent != null;

  return (
    <section className="bl-panel bl-rec" aria-labelledby="bl-rec-title">
      <div className="bl-rec__body">
        <div className="d-flex flex-column gap-1">
          <span className="bl-eyebrow">
            <Lightbulb size={12} aria-hidden="true" />
            {look.eyebrow}
          </span>
          <h2 id="bl-rec-title" className="bl-rec__headline">{recommendation.headline}</h2>
          {recommendation.description && (
            <p className="m-0 bl-text" style={{ maxWidth: "40rem" }}>{recommendation.description}</p>
          )}
        </div>

        {reasons.length > 0 && (
          <div className="d-flex flex-column gap-2">
            <span className="bl-meta">
              {reasons.length === 1 ? "The feature behind this" : "The features behind this"}
            </span>
            <div className="bl-reasons">
              {reasons.map((reason) => (
                <Reason key={reason.key} reason={reason} planName={recommendation.type === "upgrade" ? plan?.name : null} />
              ))}
            </div>
          </div>
        )}

        {showPeriod && (
          <div className="d-flex flex-column gap-2" style={{ maxWidth: "28rem" }}>
            <div className="d-flex flex-row justify-content-between bl-meta">
              <span>
                Billing period · {formatDate(subscription.start_date)} – {formatDate(subscription.end_date)}
              </span>
              <span className="bl-num">{subscription.days_left} days left</span>
            </div>
            <MeterRow
              percent={subscription.elapsed_percent}
              status={subscription.renewal_due ? "critical" : "healthy"}
              label="Billing period elapsed"
            />
          </div>
        )}
      </div>

      {plan && (
        <div className="bl-rec__aside" role="complementary" aria-label={look.planLabel}>
          <div className="d-flex flex-column gap-1">
            <span className="bl-meta">{look.planLabel}</span>
            <span className="bl-card-title">{plan.name}</span>
          </div>
          <div className="d-flex flex-column">
            <span className="bl-price">
              {formatMoney(plan.price)}
              <small>{plan.currency} / year</small>
            </span>
            <span className="bl-meta">
              About {formatMoney(Math.round((Number(plan.price) || 0) / 12), plan.currency)} a month
            </span>
          </div>
          {actions && <div className="bl-rec__actions">{actions}</div>}
        </div>
      )}
    </section>
  );
}

function Reason({ reason, planName }) {
  const isBoolean = reason.limit_type === "boolean";
  const target = reason.recommended_unlimited
    ? "Unlimited"
    : reason.recommended_limit != null
      ? formatLimit({ value: reason.recommended_limit })
      : null;

  return (
    <div className="bl-reason">
      <div className="d-flex flex-column" style={{ minWidth: 0 }}>
        <span className="fw-medium text-truncate" style={{ color: "var(--iron-800)" }} title={reason.name}>{reason.name}</span>
        <span className="bl-meta bl-num">
          {isBoolean ? "Not in your plan" : `${formatLimit({ value: reason.used })} of ${formatLimit({ value: reason.current_limit })} used`}
        </span>
      </div>
      {isBoolean ? (
        <span className="bl-meta">{reason.message}</span>
      ) : (
        <MeterRow percent={reason.percent} status={reason.status} label={`${reason.name} usage`} />
      )}
      {target && planName ? (
        <span className="bl-reason__target" title={`On the ${planName}`}>
          <ArrowRight size={12} aria-hidden="true" />
          <strong className="bl-num">{target}</strong> on {planName}
        </span>
      ) : (
        <span />
      )}
    </div>
  );
}
