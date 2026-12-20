import { ArrowLeft, ArrowRight, Headset, LifeBuoy, Lock, Zap } from "lucide-react";
import { useMemo } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import SubscriptionCheckOutWizzard from "../../DrawerContent/Subscription/SubscriptionCheckout/SubscriptionCheckoutWizzard";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import PlanCard from "../../components/Subscription/PlanCard";
import DrawerTrigger from "../../components/drawer/DrawerTrigger";
import { NotFoundError } from "../../components/errors/Error";
import { useGetSubscriptionPlans } from "../../hooks/subscription/useGetSubscriptionPlans";
import PlanLimitsDrawer from "../../DrawerContent/Subscription/PlanLimitsDrawer";
import { SALES_CONTACT_URL, SIGNUP_PROMISES, toSignupPlans } from "../../utils/subscription/planDisplay";
import { DRAWER_SIZE } from "@/constants/ui";
import { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

const PROMISE_ICONS = { lock: Lock, zap: Zap, headset: Headset };

function SubcriptionPlan() {
  const navigate = useNavigate();
  const schoolCredentials = useSelector((state) => state.auth.signUpForm);
  const darkMode = useSelector((state) => state.theme.darkMode);
  const { data, isLoading, error } = useGetSubscriptionPlans(schoolCredentials?.countryId?.id);
  const plans = useMemo(() => toSignupPlans(data?.data ?? []), [data]);
  const currency = plans[0]?.currency;

  return (
    <div className={`signup-plans ${darkMode ? "signup-plans--dark" : ""} w-100 height-100 d-flex flex-column`}>
      <div className="container d-flex flex-column flex-grow-1 pt-3 pb-4" style={{ maxWidth: "1500px" }}>
        <header className="d-flex flex-row align-items-center justify-content-between font-size-sm">
          <img src="/logo/logo-transparent.png" alt="Smart School Suite" className="signup-plans__logo" />
          <a href={SALES_CONTACT_URL} className="signup-plans__help">
            <LifeBuoy size={14} aria-hidden="true" />
            Need help?
          </a>
        </header>

        <div className="d-flex flex-column align-items-center text-center gap-2 mt-4 mb-4">
          <span className="signup-plans__eyebrow">Step 4 of 4 · Choose a plan</span>
          <h4 className="signup-plans__title m-0">Choose the best plan for your school</h4>
          <span className="signup-plans__subtitle">
            Every plan includes the full Smart School Suite. Higher plans raise the limits you'll use the most.
          </span>
          {currency && (
            <span className="signup-plans__meta">
              Prices in {currency} · billed yearly
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="plan-grid--fixed">
            {[...Array(4)].map((_, index) => (
              <RectangleSkeleton key={index} height="24rem" speed={1} />
            ))}
          </div>
        ) : error ? (
          <NotFoundError
            title={translateServer(error?.response?.data?.errors?.title)}
            description={translateServer(error?.response?.data?.errors?.description)}
          />
        ) : (
          <>
            <div className="plan-grid--fixed" style={{ "--plan-columns": Math.min(plans.length, 4) || 1 }}>
              {plans.map((plan, index) => (
                <PlanCard
                  key={plan.id}
                  plan={plan}
                  maxFeatures={5}
                  className="plan-card--enter"
                  style={{ "--plan-index": index }}
                  gainsHeading={plan.below_name ? `Everything in ${plan.below_name}, plus` : undefined}
                  cta={<PickPlan plan={plan} countryId={schoolCredentials?.country_id?.id} />}
                  details={
                    plan.features.length > 0 && (
                      <DrawerTrigger
                        className=""
                        title={tr("{{name}} limits", { name: plan.name })}
                        placement="right"
                        size={DRAWER_SIZE.MD}
                        drawerChildren={PlanLimitsDrawer}
                        drawerData={{ plan, baseline: plan.below_name ?? "the plan below" }}
                      >
                        <button type="button" className="plan-card__link">
                          See all {plan.features.length} limits
                        </button>
                      </DrawerTrigger>
                    )
                  }
                />
              ))}
            </div>

            <ul className="plan-promises list-unstyled">
              {SIGNUP_PROMISES.map((promise) => {
                const PromiseIcon = PROMISE_ICONS[promise.icon];
                return (
                  <li key={promise.title}>
                    <span className="plan-promises__icon" aria-hidden="true">
                      <PromiseIcon size={14} />
                    </span>
                    <span className="d-flex flex-column">
                      <span className="fw-semibold font-size-xs signup-plans__strong">{promise.title}</span>
                      <span className="signup-plans__muted" style={{ fontSize: "0.7rem" }}>{promise.description}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </>
        )}

        <div className="mt-auto pt-4">
          <button type="button" className="signup-plans__back" onClick={() => navigate("/register/school-admin")}>
            <ArrowLeft size={14} aria-hidden="true" />
            Back to Create Admin
          </button>
        </div>
      </div>
    </div>
  );
}
export default SubcriptionPlan;

function PickPlan({ plan, countryId }) {
  return (
    <DrawerTrigger
      title="Complete Your School Subscription"
      placement="right"
      drawerChildren={SubscriptionCheckOutWizzard}
      showHeader={true}
      closeOnOutsideClick={false}
      drawerData={{
        plan_id: plan.id,
        plan: plan.raw,
        country_id: countryId,
        currency: plan.currency,
        price: plan.raw?.price,
      }}
      size={DRAWER_SIZE.XL}
    >
      <button type="button" className={`plan-card__cta plan-card__cta--arrow ${plan.is_featured ? "plan-card__cta--primary" : ""}`}>
        <span className="plan-card__cta-label">Choose {plan.name}</span>
        <ArrowRight size={14} className="plan-card__cta-arrow flex-shrink-0" aria-hidden="true" />
      </button>
    </DrawerTrigger>
  );
}
