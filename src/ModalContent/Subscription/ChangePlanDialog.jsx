import { ArrowRight, Check, Crown, Lock, RefreshCw, Rocket, Smartphone, Sparkles } from "lucide-react";
import { useState } from "react";
import ConfirmDialog from "../../components/Modals/ConfirmDialog";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { useFormError } from "../../hooks/form/useFormError";
import { useGetPaymentMethod } from "../../hooks/paymentMethod/useGetPaymentMethod";
import { useRenewPlan, useUpgradePlan } from "../../hooks/subscription/useChangePlan";
import { formatDate, formatLimit, formatMoney, planGains } from "../../utils/subscription/planDisplay";

/**
 * Upgrade to another plan or renew the current one.
 *
 *   <ModalButton action={{ modalContent: ChangePlanDialog }}
 *     rowData={{ mode: "upgrade" | "renew", plan, currentPlan, subscription }} />
 */
export default function ChangePlanDialog({ handleClose, rowData }) {
  const { mode = "upgrade", plan, currentPlan, subscription, focusKeys = [] } = rowData ?? {};
  const isRenew = mode === "renew";
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } = useFormError(
    isRenew ? "Renewal failed" : "Upgrade failed",
  );
  const { data: methods, isLoading } = useGetPaymentMethod(plan?.country_id);
  const [methodId, setMethodId] = useState(null);
  const [phone, setPhone] = useState("");

  const upgrade = useUpgradePlan(handleClose);
  const renew = useRenewPlan(handleClose);
  const isPending = upgrade.isPending || renew.isPending;

  const paymentMethods = (methods?.data ?? []).flatMap((group) => group?.methods ?? []);
  const gains = isRenew ? [] : planGains(plan, 3, focusKeys).filter((f) => f.change === "up");

  const handleConfirm = () => {
    clearFormError();
    if (!methodId) {
      setClientError("Choose how to pay", ["Pick a payment method to continue."]);
      return;
    }
    if (!/^\+?\d{8,15}$/.test(phone.replace(/\s/g, ""))) {
      setClientError("Check the phone number", ["Enter the mobile money number that will pay, e.g. 6XXXXXXXX."]);
      return;
    }
    const payload = { payment_method_id: methodId, phone_number: phone.replace(/\s/g, "") };
    if (isRenew) {
      renew.mutate({ ...payload, plan_id: plan?.id }, { onError: handleServerError });
    } else {
      upgrade.mutate({ ...payload, new_plan_id: plan?.id }, { onError: handleServerError });
    }
  };

  const period = coveragePeriod(isRenew, subscription);
  const keeps = isRenew ? planGains(plan, 3, focusKeys) : [];
  const paymentReady = Boolean(methodId) && phone.replace(/\s/g, "").length >= 8;

  return (
    <ConfirmDialog
      title={isRenew ? `Renew ${plan?.name}` : `Upgrade to ${plan?.name}`}
      icon={isRenew ? RefreshCw : Rocket}
      confirmLabel={`Pay ${formatMoney(plan?.price, plan?.currency)}`}
      onConfirm={handleConfirm}
      onCancel={handleClose}
      isPending={isPending}
      error={formError}
      errorRef={errorBannerRef}
      onDismissError={clearFormError}
    >
      <section className="change-plan__summary" aria-label="Plan summary">
        <div className="d-flex flex-row align-items-start justify-content-between gap-3">
          <div className="d-flex flex-column gap-1" style={{ minWidth: 0 }}>
            <span className={`change-plan__tag ${isRenew ? "" : "change-plan__tag--upgrade"}`}>
              {isRenew ? <RefreshCw size={10} aria-hidden="true" /> : <Sparkles size={10} aria-hidden="true" />}
              {isRenew ? "Renewal" : "Upgrade"}
            </span>
            <div className="d-flex flex-row align-items-center gap-2" style={{ minWidth: 0 }}>
              {!isRenew && currentPlan && (
                <>
                  <span className="text-iron-500 text-truncate">{currentPlan.name}</span>
                  <ArrowRight size={13} className="text-iron-400 flex-shrink-0" aria-hidden="true" />
                </>
              )}
              <span className="fw-semibold text-iron-900 text-truncate" style={{ fontSize: "0.95rem" }}>{plan?.name}</span>
              {plan?.max_plan && <Crown size={13} className="text-old-lace-500 flex-shrink-0" aria-label="Top plan" />}
            </div>
          </div>
          <div className="d-flex flex-column align-items-end flex-shrink-0">
            <span className="change-plan__price">
              {formatMoney(plan?.price)}
              <span className="font-size-xs fw-medium text-iron-500 ms-1">{plan?.currency} / year</span>
            </span>
            <span className="text-iron-400" style={{ fontSize: "0.68rem" }}>
              About {formatMoney(Math.round((Number(plan?.price) || 0) / 12), plan?.currency)} a month
            </span>
          </div>
        </div>

        <div className="change-plan__timeline" aria-label="Coverage">
          <div className="d-flex flex-column">
            <span className="change-plan__label">{isRenew ? "New period starts" : "New limits from"}</span>
            <span className="fw-medium text-iron-800">{period.start}</span>
          </div>
          <span className="change-plan__track" aria-hidden="true">
            <span>12 months</span>
          </span>
          <div className="d-flex flex-column align-items-end">
            <span className="change-plan__label">Covered until</span>
            <span className="fw-semibold text-iron-900">{period.end}</span>
          </div>
        </div>

        {(gains.length > 0 || keeps.length > 0) && (
          <div className="d-flex flex-column gap-2">
            <span className="change-plan__label">{isRenew ? "Your limits stay the same" : "What you gain"}</span>
            <ul className="list-unstyled m-0 d-flex flex-column gap-2">
              {(isRenew ? keeps : gains).map((feature) => (
                <li key={feature.key} className="d-flex flex-row align-items-center gap-2 font-size-xs" style={{ minWidth: 0 }}>
                  <span
                    className={`d-grid rounded-circle flex-shrink-0 ${isRenew ? "bg-fern-50 text-fern-600" : "bg-primary-100 text-primary-600"}`}
                    style={{ width: "1.1rem", height: "1.1rem", placeItems: "center" }}
                    aria-hidden="true"
                  >
                    <Check size={10} strokeWidth={3} />
                  </span>
                  <span className="text-truncate text-iron-700">
                    <span className="fw-semibold text-iron-900">{formatLimit(feature)}</span> {feature.name}
                  </span>
                  {!isRenew && feature.multiplier > 1 && (
                    <span className="ms-auto flex-shrink-0 rounded-pill px-2 bg-primary-50 text-primary-700 fw-semibold" style={{ fontSize: "0.65rem" }}>
                      {feature.multiplier}×
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <fieldset className="d-flex flex-column gap-2 border-0 p-0 m-0">
        <legend className="change-plan__step mb-1">
          <span className={`change-plan__step-dot ${methodId ? "change-plan__step-dot--done" : ""}`}>
            {methodId ? <Check size={9} strokeWidth={3} /> : "1"}
          </span>
          Pay with
        </legend>
        {isLoading ? (
          <RectangleSkeleton height="3rem" />
        ) : paymentMethods.length === 0 ? (
          <span className="text-iron-500 font-size-xs">No payment method is available for your country yet. Contact support to change your plan.</span>
        ) : (
          <div className="change-plan__methods" role="radiogroup">
            {paymentMethods.map((method) => {
              const selected = methodId === method.id;
              return (
                <label key={method.id} className={`change-plan__method ${selected ? "change-plan__method--selected" : ""}`}>
                  <input
                    type="radio"
                    name="payment-method"
                    className="visually-hidden"
                    checked={selected}
                    onChange={() => {
                      setMethodId(method.id);
                      clearFormError();
                    }}
                  />
                  <img
                    src={method.logoUrl || (method.key === "orange_mobile_money" ? "/images/orange.jpg" : "/images/mtn.jpg")}
                    alt=""
                    className="rounded-2 object-fit-cover flex-shrink-0"
                    style={{ width: 26, height: 26 }}
                  />
                  <span className="font-size-xs fw-medium text-truncate flex-grow-1">{method.name}</span>
                  <span className="change-plan__radio" aria-hidden="true">
                    {selected && <Check size={10} strokeWidth={3} />}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </fieldset>

      <label className="d-flex flex-column gap-1">
        <span className="change-plan__step">
          <span className={`change-plan__step-dot ${paymentReady ? "change-plan__step-dot--done" : ""}`}>
            {paymentReady ? <Check size={9} strokeWidth={3} /> : "2"}
          </span>
          Mobile money number
        </span>
        <span className="change-plan__phone">
          <Smartphone size={14} className="text-iron-400 flex-shrink-0" aria-hidden="true" />
          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className="font-size-sm"
            placeholder="6XXXXXXXX"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              clearFormError();
            }}
          />
        </span>
      </label>

      <div className="change-plan__total">
        <div className="d-flex flex-row justify-content-between text-iron-500 font-size-xs">
          <span>{plan?.name} · 12 months</span>
          <span>{formatMoney(plan?.price, plan?.currency)}</span>
        </div>
        <div className="d-flex flex-row justify-content-between align-items-baseline">
          <span className="fw-semibold text-iron-900">Total due today</span>
          <span className="change-plan__price" style={{ fontSize: "1.05rem" }}>{formatMoney(plan?.price, plan?.currency)}</span>
        </div>
        <span className="d-flex flex-row align-items-center gap-1 text-iron-400" style={{ fontSize: "0.68rem" }}>
          <Lock size={11} aria-hidden="true" />
          {isRenew
            ? "Approve the request on your phone to finish. Nothing changes in your school."
            : "Approve the request on your phone. New limits apply right away, and all your data stays."}
        </span>
      </div>
    </ConfirmDialog>
  );
}

const YEAR_DAYS = 365;

/** When the paid period starts and ends (mirrors SchoolSubscriptionService). */
function coveragePeriod(isRenew, subscription) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const currentEnd = subscription?.end_date ? new Date(subscription.end_date) : null;
  const start = isRenew && currentEnd && currentEnd > today ? currentEnd : today;
  const end = new Date(start);
  end.setDate(end.getDate() + YEAR_DAYS);
  return {
    start: start === today ? "Today" : formatDate(start.toISOString()),
    end: formatDate(end.toISOString()),
  };
}
