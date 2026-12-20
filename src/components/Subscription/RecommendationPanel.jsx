import { ArrowRight, Lightbulb } from "lucide-react";
import { RECOMMENDATION_LOOK, formatDate, formatLimit, formatMoney } from "../../utils/subscription/planDisplay";
import { Eyebrow, PANEL, Price } from "./BillingParts";
import { MeterRow } from "./UsageMeter";
import { tr } from "../../i18n/T";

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
    <section className={`${PANEL} overflow-hidden`} aria-labelledby="billing-rec-title">
      <div className="row g-0">
        <div className="col-12 col-xl d-flex flex-column gap-3 px-3 py-3" style={{ minWidth: 0 }}>
          <div className="d-flex flex-column gap-1">
            <Eyebrow icon={Lightbulb}>{look.eyebrow}</Eyebrow>
            <h2 id="billing-rec-title" className="m-0 font-size-md fw-semibold text-iron-800">
              {recommendation.headline}
            </h2>
            {recommendation.description && (
              <p className="m-0 font-size-sm text-iron-700" style={{ maxWidth: "40rem", lineHeight: 1.6 }}>
                {recommendation.description}
              </p>
            )}
          </div>

          {reasons.length > 0 && (
            <div className="d-flex flex-column gap-2">
              <span className="font-size-xs text-iron-500">
                {reasons.length === 1 ? "The feature behind this" : "The features behind this"}
              </span>
              <div className="border rounded-3">
                {reasons.map((reason, index) => (
                  <Reason
                    key={reason.key}
                    reason={reason}
                    planName={recommendation.type === "upgrade" ? plan?.name : null}
                    divided={index > 0}
                  />
                ))}
              </div>
            </div>
          )}

          {showPeriod && (
            <div className="d-flex flex-column gap-2" style={{ maxWidth: "28rem" }}>
              <div className="d-flex flex-row justify-content-between font-size-xs text-iron-500">
                <span>
                  Billing period · {formatDate(subscription.start_date)} – {formatDate(subscription.end_date)}
                </span>
                <span>{subscription.days_left} days left</span>
              </div>
              <MeterRow
                percent={subscription.elapsed_percent}
                status={subscription.renewal_due ? "warning" : "healthy"}
                label="Billing period elapsed"
              />
            </div>
          )}
        </div>

        {plan && (
          <div
            className="col-12 col-xl-3 d-flex flex-column gap-3 px-3 py-3 bg-white border-start"
            role="complementary"
            aria-label={look.planLabel}
          >
            <div className="d-flex flex-column gap-1">
              <span className="font-size-xs text-iron-500">{look.planLabel}</span>
              <span className="font-size-sm fw-semibold text-iron-800">{plan.name}</span>
            </div>
            <div className="d-flex flex-column">
              <Price amount={formatMoney(plan.price)} currency={plan.currency} />
              <span className="font-size-xs text-iron-500">
                About {formatMoney(Math.round((Number(plan.price) || 0) / 12), plan.currency)} a month
              </span>
            </div>
            {actions && <div className="d-flex flex-column gap-2 mt-auto">{actions}</div>}
          </div>
        )}
      </div>
    </section>
  );
}

function Reason({ reason, planName, divided }) {
  const isBoolean = reason.limit_type === "boolean";
  const target = reason.recommended_unlimited
    ? "Unlimited"
    : reason.recommended_limit != null
      ? formatLimit({ value: reason.recommended_limit })
      : null;

  return (
    <div className={`row gx-3 gy-2 align-items-center mx-0 px-2 py-2 ${divided ? "border-top" : ""}`}>
      <div className="col-12 col-md-4 d-flex flex-column ps-0" style={{ minWidth: 0 }}>
        <span className="font-size-sm fw-medium text-iron-800 text-truncate" title={reason.name}>{reason.name}</span>
        <span className="font-size-xs text-iron-500">
          {isBoolean ? "Not in your plan" : `${formatLimit({ value: reason.used })} of ${formatLimit({ value: reason.current_limit })} used`}
        </span>
      </div>
      <div className="col-12 col-md-5">
        {isBoolean ? (
          <span className="font-size-xs text-iron-500">{reason.message}</span>
        ) : (
          <MeterRow percent={reason.percent} status={reason.status} label={tr("{{name}} usage", { name: reason.name })} />
        )}
      </div>
      <div className="col-12 col-md-3 d-flex justify-content-md-end pe-0">
        {target && planName && (
          <span className="d-inline-flex align-items-center gap-1 font-size-xs text-iron-500 text-nowrap" title={tr("On the {{planName}}", { planName })}>
            <ArrowRight size={12} aria-hidden="true" />
            <strong className="fw-semibold text-iron-800">{target}</strong> on {planName}
          </span>
        )}
      </div>
    </div>
  );
}
