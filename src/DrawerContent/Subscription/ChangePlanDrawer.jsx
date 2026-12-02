import { ArrowRight, Check, Crown, Lock, RefreshCw, Smartphone, Sparkles } from "lucide-react";
import { useState } from "react";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { SingleSpinner } from "../../components/Spinners/Spinners";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { useFormError } from "../../hooks/form/useFormError";
import { useGetPaymentMethod } from "../../hooks/paymentMethod/useGetPaymentMethod";
import { useRenewPlan, useUpgradePlan } from "../../hooks/subscription/useChangePlan";
import { Price, SOLID_BORDER, buttonProps, ironBorder, ironOutline } from "../../components/Subscription/BillingParts";
import { formatDate, formatLimit, formatMoney, planGains } from "../../utils/subscription/planDisplay";

const STEP_DOT = { width: "1rem", height: "1rem", placeItems: "center", fontSize: "0.625rem" };

/**
 * Drawer to upgrade to another plan or renew the current one: the plan and
 * what it covers, how to pay, and the total, with Pay pinned at the bottom.
 *
 *   <DrawerTrigger drawerChildren={ChangePlanDrawer} title="Upgrade to Growth Plan"
 *     drawerData={{ mode: "upgrade" | "renew", plan, currentPlan, subscription }} />
 */
export default function ChangePlanDrawer({ handleClose, drawerData }) {
  const { mode = "upgrade", plan, currentPlan, subscription, focusKeys = [] } = drawerData ?? {};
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
    <div className="d-flex flex-column flex-grow-1 font-size-sm text-iron-800" style={{ minHeight: 0 }}>
      <div className="drawer-content d-flex flex-column gap-4 px-3 py-3">
      <FormErrorBanner ref={errorBannerRef} error={formError} onDismiss={clearFormError} className="m-0" />
      <section className="d-flex flex-column gap-3 p-3 border rounded-3 bg-iron-50 text-iron-800" style={ironBorder(200)} aria-label="Plan summary">
        <div className="d-flex flex-row align-items-start justify-content-between gap-3">
          <div className="d-flex flex-column gap-1" style={{ minWidth: 0 }}>
            <span className="font-size-xs fw-medium text-iron-500 d-inline-flex align-items-center gap-1">
              {isRenew ? <RefreshCw size={12} aria-hidden="true" /> : <Sparkles size={12} aria-hidden="true" />}
              {isRenew ? "Renewal" : "Upgrade"}
            </span>
            <div className="d-flex flex-row align-items-center gap-2" style={{ minWidth: 0 }}>
              {!isRenew && currentPlan && (
                <>
                  <span className="text-iron-500 text-truncate">{currentPlan.name}</span>
                  <ArrowRight size={13} className="text-iron-400 flex-shrink-0" aria-hidden="true" />
                </>
              )}
              <span className="fw-semibold text-iron-800 text-truncate" style={{ fontSize: "0.875rem" }}>{plan?.name}</span>
              {plan?.max_plan && <Crown size={13} className="text-iron-500 flex-shrink-0" aria-label="Top plan" />}
            </div>
          </div>
          <div className="d-flex flex-column align-items-end flex-shrink-0">
            <Price amount={formatMoney(plan?.price)} currency={plan?.currency} />
            <span className="text-iron-500" style={{ fontSize: "0.75rem" }}>
              About {formatMoney(Math.round((Number(plan?.price) || 0) / 12), plan?.currency)} a month
            </span>
          </div>
        </div>

        <div className="d-flex flex-row align-items-center gap-3 pt-3 border-top font-size-sm" style={ironBorder(200)} aria-label="Coverage">
          <div className="d-flex flex-column">
            <span className="font-size-xs fw-medium text-iron-500">{isRenew ? "New period starts" : "New limits from"}</span>
            <span className="fw-medium text-iron-800">{period.start}</span>
          </div>
          <span className="d-flex flex-row align-items-center flex-grow-1" aria-hidden="true">
            <span className="flex-grow-1 border-top" style={ironBorder(300)} />
            <span className="px-2 rounded-2 bg-white text-iron-500" style={{ fontSize: "0.6875rem", ...ironOutline(200) }}>12 months</span>
            <span className="flex-grow-1 border-top" style={ironBorder(300)} />
            <span className="rounded-circle bg-iron-800 flex-shrink-0" style={{ width: "0.375rem", height: "0.375rem" }} />
          </span>
          <div className="d-flex flex-column align-items-end">
            <span className="font-size-xs fw-medium text-iron-500">Covered until</span>
            <span className="fw-semibold text-iron-800">{period.end}</span>
          </div>
        </div>

        {(gains.length > 0 || keeps.length > 0) && (
          <div className="d-flex flex-column gap-2">
            <span className="font-size-xs fw-medium text-iron-500">{isRenew ? "Your limits stay the same" : "What you gain"}</span>
            <ul className="list-unstyled m-0 d-flex flex-column gap-2">
              {(isRenew ? keeps : gains).map((feature) => (
                <li key={feature.key} className="d-flex flex-row align-items-center gap-2 font-size-xs" style={{ minWidth: 0 }}>
                  <Check size={14} strokeWidth={2.5} className="text-fern-500 flex-shrink-0" aria-hidden="true" />
                  <span className="text-truncate text-iron-700">
                    <span className="fw-semibold text-iron-800">{formatLimit(feature)}</span> {feature.name}
                  </span>
                  {!isRenew && feature.multiplier > 1 && (
                    <span className="ms-auto flex-shrink-0 text-iron-500 fw-medium" style={{ fontSize: "0.75rem" }}>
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
        <legend className="d-inline-flex align-items-center gap-2 font-size-xs fw-semibold text-iron-700 mb-1">
          <span className={`d-inline-grid flex-shrink-0 rounded-circle transition-all ${methodId ? "primary-background text-white" : "bg-iron-200 text-iron-600"}`} style={STEP_DOT}>
            {methodId ? <Check size={9} strokeWidth={3} /> : "1"}
          </span>
          Pay with
        </legend>
        {isLoading ? (
          <RectangleSkeleton height="3rem" />
        ) : paymentMethods.length === 0 ? (
          <span className="text-iron-500 font-size-xs">No payment method is available for your country yet. Contact support to change your plan.</span>
        ) : (
          <div className="d-grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(10rem, 1fr))" }} role="radiogroup">
            {paymentMethods.map((method) => {
              const selected = methodId === method.id;
              return (
                <label
                  key={method.id}
                  className={`d-flex flex-row align-items-center gap-2 px-3 py-2 rounded-3 cursor-pointer transition-all ${
                    selected ? "bg-primary-50 border-primary-500" : "bg-white border-iron-200 hover-bg-primary-50 hover-border-primary-200"
                  }`}
                  style={{ minWidth: 0, ...SOLID_BORDER }}
                >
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
                  <span
                    className={`d-grid flex-shrink-0 rounded-circle transition-all text-white ${selected ? "primary-background border-primary-500" : "border-iron-300"}`}
                    style={{ width: "1rem", height: "1rem", placeItems: "center", ...SOLID_BORDER }}
                    aria-hidden="true"
                  >
                    {selected && <Check size={10} strokeWidth={3} />}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </fieldset>

      <label className="d-flex flex-column gap-1">
        <span className="d-inline-flex align-items-center gap-2 font-size-xs fw-semibold text-iron-700">
          <span className={`d-inline-grid flex-shrink-0 rounded-circle transition-all ${paymentReady ? "primary-background text-white" : "bg-iron-200 text-iron-600"}`} style={STEP_DOT}>
            {paymentReady ? <Check size={9} strokeWidth={3} /> : "2"}
          </span>
          Mobile money number
        </span>
        <span className="d-flex flex-row align-items-center gap-2 px-3 rounded-3 bg-white border-iron-200 hover-border-primary-200 transition-all" style={SOLID_BORDER}>
          <Smartphone size={14} className="text-iron-400 flex-shrink-0" aria-hidden="true" />
          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className="form-control border-0 shadow-none bg-transparent px-0 py-2 font-size-sm text-iron-800"
            placeholder="6XXXXXXXX"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              clearFormError();
            }}
          />
        </span>
      </label>

      <div className="d-flex flex-column gap-2 pt-3 border-top" style={ironBorder(200)}>
        <div className="d-flex flex-row justify-content-between text-iron-500 font-size-xs">
          <span>{plan?.name} · 12 months</span>
          <span>{formatMoney(plan?.price, plan?.currency)}</span>
        </div>
        <div className="d-flex flex-row justify-content-between align-items-baseline">
          <span className="fw-semibold text-iron-800">Total due today</span>
          <span className="font-size-md fw-semibold text-iron-800 text-nowrap">{formatMoney(plan?.price, plan?.currency)}</span>
        </div>
        <span className="d-flex flex-row align-items-center gap-1 text-iron-500" style={{ fontSize: "0.75rem" }}>
          <Lock size={11} aria-hidden="true" />
          {isRenew
            ? "Approve the request on your phone to finish. Nothing changes in your school."
            : "Approve the request on your phone. New limits apply right away, and all your data stays."}
        </span>
      </div>
      </div>

      <div className="drawer-footer border-top px-3 py-3" style={ironBorder(200)}>
        <button type="button" {...buttonProps("ghost")} onClick={() => handleClose?.()} disabled={isPending}>
          Cancel
        </button>
        <button type="button" {...buttonProps("primary")} onClick={handleConfirm} disabled={isPending} style={{ ...buttonProps("primary").style, minWidth: "9rem" }}>
          {isPending ? <SingleSpinner /> : `Pay ${formatMoney(plan?.price, plan?.currency)}`}
        </button>
      </div>
    </div>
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
