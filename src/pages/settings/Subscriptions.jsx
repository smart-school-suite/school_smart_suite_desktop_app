import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BarChart3, CalendarClock, Gauge, Headset, Layers, ShieldCheck, Zap } from "lucide-react";
import { useRef, useState } from "react";
import { ModalButton } from "../../components/DataTableComponents/ActionComponent";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import BillingPlanCard from "../../components/Subscription/BillingPlanCard";
import PlanComparisonTable from "../../components/Subscription/PlanComparisonTable";
import RecommendationPanel from "../../components/Subscription/RecommendationPanel";
import UsageTable from "../../components/Subscription/UsageTable";
import EmptyState from "../../components/errors/EmptyState";
import { useGetPlanInsights } from "../../hooks/subscription/useGetPlanInsights";
import ChangePlanDialog from "../../ModalContent/Subscription/ChangePlanDialog";
import PlanDetailsDialog from "../../ModalContent/Subscription/PlanDetailsDialog";
import "../../styles/billing.css";
import { PLAN_PROMISES, SALES_CONTACT_URL, formatDate, formatMoney } from "../../utils/subscription/planDisplay";

const TABS = [
  { id: "plans", label: "Plans" },
  { id: "usage", label: "Usage & limits" },
  { id: "compare", label: "Compare features" },
];

const PROMISE_ICONS = { zap: Zap, shield: ShieldCheck, chart: BarChart3 };

const SUBSCRIPTION_STATUS = {
  active: { label: "Active", tone: "" },
  expired: { label: "Expired", tone: "alert" },
  cancelled: { label: "Cancelled", tone: "muted" },
  pending: { label: "Pending", tone: "muted" },
};

function Subscriptions() {
  const { data: insights, isLoading, error, refetch } = useGetPlanInsights();
  const [tab, setTab] = useState("plans");
  const plansRef = useRef(null);

  const showTab = (id) => {
    setTab(id);
    plansRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="billing h-100 d-flex flex-column">
      <div className="flex-grow-1 scroll-bar-sm over-flow-y-auto over-flow-x-hidden" style={{ minHeight: 0 }}>
        <div className="d-flex flex-column gap-4 px-1 pt-2 pb-5">
          <PageHeader subscription={insights?.subscription} />

          {isLoading ? (
            <PageSkeleton />
          ) : error ? (
            <EmptyState
              mascot="error"
              height="60dvh"
              mascotHeight="7rem"
              title={error?.response?.data?.errors?.title ?? "We couldn't load your plans"}
              description={error?.response?.data?.errors?.description ?? "Check your connection and try again."}
              actions={
                <button type="button" className="bl-btn bl-btn--primary" onClick={() => refetch()}>
                  Try again
                </button>
              }
            />
          ) : !insights?.plans?.length ? (
            <EmptyState
              mascot="sad"
              height="60dvh"
              mascotHeight="7rem"
              title="No plans available yet"
              description="There are no active plans for your country. Contact support and we'll set your school up."
            />
          ) : (
            <Content insights={insights} tab={tab} setTab={setTab} showTab={showTab} plansRef={plansRef} />
          )}
        </div>
      </div>
    </div>
  );
}
export default Subscriptions;

function PageHeader({ subscription }) {
  const status = SUBSCRIPTION_STATUS[subscription?.status] ?? (subscription?.status ? { label: subscription.status, tone: "muted" } : null);
  return (
    <header className="bl-header">
      <div className="d-flex flex-column gap-1">
        <h1 className="bl-title">Subscription & Billing</h1>
        <span className="bl-muted">Your plan, how your school uses it, and the plans that fit as you grow.</span>
      </div>
      {subscription && (
        <div className="bl-header__plan">
          {status && (
            <span className={`bl-status ${status.tone ? `bl-status--${status.tone}` : ""} text-capitalize`}>{status.label}</span>
          )}
          <span className="bl-header__sep" aria-hidden="true" />
          <span>
            <strong>{subscription.plan?.name}</strong> · renews {formatDate(subscription.end_date)}
          </span>
        </div>
      )}
    </header>
  );
}

function Content({ insights, tab, setTab, showTab, plansRef }) {
  const reduceMotion = useReducedMotion();
  const { subscription, usage = [], usage_summary: summary, plans, recommendation } = insights;
  const currentPlan = plans.find((plan) => plan.is_current) ?? null;
  const planById = (id) => plans.find((plan) => plan.id === id);
  const renewalDue = subscription?.renewal_due || subscription?.status === "expired";
  // usage arrives busiest first; plan cards lead with gains on those features
  const focusKeys = usage.filter((row) => row.ratio !== null).map((row) => row.key);

  return (
    <>
      {subscription && <Overview subscription={subscription} summary={summary} renewalDue={renewalDue} />}

      <RecommendationPanel
        recommendation={recommendation}
        subscription={subscription}
        actions={
          <RecommendationActions
            recommendation={recommendation}
            plan={planById(recommendation?.plan_id)}
            currentPlan={currentPlan}
            subscription={subscription}
            focusKeys={focusKeys}
            showTab={showTab}
          />
        }
      />

      <section ref={plansRef} className="bl-section" aria-labelledby="bl-plans-title" style={{ scrollMarginTop: "0.5rem" }}>
        <div className="bl-section__head">
          <div className="d-flex flex-column gap-1">
            <h2 id="bl-plans-title" className="bl-heading">Plans</h2>
            <span className="bl-muted">
              Every plan includes the full Smart School Suite. Higher plans raise the limits you use the most.
            </span>
          </div>
          <div className="bl-tabs" role="tablist" aria-label="Plan views">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`bl-tab-${item.id}`}
                aria-selected={tab === item.id}
                aria-controls={`bl-panel-${item.id}`}
                onClick={() => setTab(item.id)}
              >
                {item.label}
                {item.id === "usage" && summary?.at_risk > 0 && (
                  <span className="bl-tabs__count" aria-label={`${summary.at_risk} near their limit`}>{summary.at_risk}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            role="tabpanel"
            id={`bl-panel-${tab}`}
            aria-labelledby={`bl-tab-${tab}`}
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {tab === "plans" && (
              <PlansPanel
                plans={plans}
                currentPlan={currentPlan}
                subscription={subscription}
                renewalDue={renewalDue}
                focusKeys={focusKeys}
              />
            )}
            {tab === "usage" && <UsagePanel usage={usage} summary={summary} plans={plans} currentPlan={currentPlan} />}
            {tab === "compare" && <PlanComparisonTable plans={plans} />}
          </motion.div>
        </AnimatePresence>
      </section>

      <div className="bl-panel bl-sales">
        <div className="d-flex flex-row align-items-center gap-3" style={{ minWidth: 0 }}>
          <span className="bl-icon" aria-hidden="true">
            <Headset size={16} />
          </span>
          <div className="d-flex flex-column" style={{ minWidth: 0 }}>
            <span className="bl-card-title">Need custom limits or several campuses?</span>
            <span className="bl-meta">Our team builds plans for large institutions and school groups.</span>
          </div>
        </div>
        <a href={SALES_CONTACT_URL} className="bl-btn">
          Talk to sales
        </a>
      </div>
    </>
  );
}

function Overview({ subscription, summary, renewalDue }) {
  const cells = [
    {
      icon: Layers,
      label: "Current plan",
      value: subscription.plan?.name ?? "—",
      hint: `${formatMoney(subscription.plan?.price, subscription.plan?.currency)} / year`,
    },
    {
      icon: CalendarClock,
      label: renewalDue ? "Renewal due" : "Renews on",
      value: formatDate(subscription.end_date),
      hint: subscription.days_left !== null && subscription.days_left !== undefined ? `${subscription.days_left} days left` : undefined,
    },
    {
      icon: Gauge,
      label: "Near their limit",
      value: summary?.at_risk ?? 0,
      suffix: `of ${summary?.features ?? 0} features`,
      hint: summary?.at_risk ? "See Usage & limits" : "Everything has room to grow",
    },
    {
      icon: BarChart3,
      label: "Busiest feature",
      value: summary?.busiest ? `${summary.busiest.percent}%` : "—",
      hint: summary?.busiest?.name,
    },
  ];

  return (
    <div className="bl-panel bl-overview" role="list" aria-label="Subscription overview">
      {cells.map(({ icon: CellIcon, label, value, suffix, hint }) => (
        <div key={label} className="bl-overview__cell" role="listitem">
          <span className="bl-icon" aria-hidden="true">
            <CellIcon size={16} />
          </span>
          <div className="d-flex flex-column" style={{ minWidth: 0 }}>
            <span className="bl-meta">{label}</span>
            <span className="bl-overview__value bl-num" title={typeof value === "string" ? value : undefined}>
              {value}
              {suffix && <small>{suffix}</small>}
            </span>
            {hint && <span className="bl-meta text-truncate" title={hint}>{hint}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}

function ChangePlanButton({ mode, plan, currentPlan, subscription, focusKeys, label, primary = true }) {
  return (
    <ModalButton
      classname="w-100"
      action={{ modalContent: ChangePlanDialog }}
      rowData={{ mode, plan, currentPlan, subscription, focusKeys }}
      size="md"
    >
      <button type="button" className={`bl-btn bl-btn--block ${primary ? "bl-btn--primary" : ""}`} title={label}>
        <span>{label}</span>
      </button>
    </ModalButton>
  );
}

function RecommendationActions({ recommendation, plan, currentPlan, subscription, focusKeys, showTab }) {
  if (!recommendation) return null;
  const target = plan ?? recommendation.plan;
  const secondary = (label, id) => (
    <button type="button" className="bl-btn bl-btn--block" onClick={() => showTab(id)}>
      {label}
    </button>
  );

  switch (recommendation.type) {
    case "upgrade":
      return (
        <>
          <ChangePlanButton mode="upgrade" plan={target} currentPlan={currentPlan} subscription={subscription} focusKeys={focusKeys} label={recommendation.cta_text} />
          {secondary("Compare plans", "compare")}
        </>
      );
    case "renew":
      return (
        <>
          <ChangePlanButton mode="renew" plan={target} currentPlan={currentPlan} subscription={subscription} focusKeys={focusKeys} label={recommendation.cta_text} />
          {secondary("See bigger plans", "plans")}
        </>
      );
    case "top_plan":
      return (
        <>
          <a href={SALES_CONTACT_URL} className="bl-btn bl-btn--block bl-btn--primary">
            {recommendation.cta_text}
          </a>
          {secondary("See usage", "usage")}
        </>
      );
    default:
      return (
        <>
          <button type="button" className="bl-btn bl-btn--block bl-btn--primary" onClick={() => showTab("plans")}>
            {recommendation.cta_text ?? "Compare plans"}
          </button>
          {subscription && secondary("See usage", "usage")}
        </>
      );
  }
}

function PlansPanel({ plans, currentPlan, subscription, renewalDue, focusKeys }) {
  return (
    <div className="d-flex flex-column gap-4">
      <div className="bl-plans">
        {plans.map((plan) => (
          <BillingPlanCard
            key={plan.id}
            plan={plan}
            currentPlan={currentPlan}
            focusKeys={focusKeys}
            cta={<PlanCta plan={plan} currentPlan={currentPlan} subscription={subscription} renewalDue={renewalDue} focusKeys={focusKeys} />}
            details={
              plan.features?.length > 0 && (
                <ModalButton action={{ modalContent: PlanDetailsDialog }} rowData={{ plan, monochrome: true }} size="md">
                  <button type="button" className="bl-link">See all {plan.features.length} limits</button>
                </ModalButton>
              )
            }
          />
        ))}
      </div>

      <ul className="bl-promises">
        {PLAN_PROMISES.map((promise) => {
          const PromiseIcon = PROMISE_ICONS[promise.icon];
          return (
            <li key={promise.title}>
              <span className="bl-icon" aria-hidden="true">
                <PromiseIcon size={16} />
              </span>
              <span className="d-flex flex-column">
                <span className="fw-medium" style={{ color: "var(--iron-800)" }}>{promise.title}</span>
                <span className="bl-meta">{promise.description}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function PlanCta({ plan, currentPlan, subscription, renewalDue, focusKeys }) {
  const props = { plan, currentPlan, subscription, focusKeys };

  if (plan.action === "current") {
    return renewalDue ? (
      <ChangePlanButton mode="renew" label="Renew plan" {...props} />
    ) : (
      <button type="button" className="bl-btn bl-btn--block" disabled>
        Your current plan
      </button>
    );
  }
  if (plan.action === "upgrade") {
    return <ChangePlanButton mode="upgrade" label={`Upgrade to ${plan.name}`} primary={plan.is_recommended} {...props} />;
  }
  return (
    <button type="button" className="bl-btn bl-btn--block" disabled title="Downgrades are handled by our support team">
      {plan.action === "downgrade" ? "Below your current plan" : "Available at sign-up"}
    </button>
  );
}

function UsagePanel({ usage, summary, plans, currentPlan }) {
  if (!usage.length) {
    return (
      <EmptyState
        mascot="empty"
        height="16rem"
        mascotHeight="6rem"
        title="No usage to show yet"
        description="Usage appears here once your school has an active subscription."
      />
    );
  }

  // the cheapest bigger plan that raises each feature's limit
  const nextPlanFor = (row) => {
    const bigger = plans.filter((plan) => currentPlan && plan.price > currentPlan.price);
    for (const plan of bigger) {
      const feature = plan.features.find((f) => f.key === row.key);
      if (feature && (feature.unlimited || feature.value > (row.limit ?? 0))) {
        return { name: plan.name, value: feature.value, unlimited: feature.unlimited };
      }
    }
    return null;
  };

  return (
    <div className="d-flex flex-column gap-3">
      {summary && (
        <span className="bl-meta bl-num">
          {summary.at_risk > 0
            ? `${summary.at_risk} of ${summary.features} features are near their limit`
            : `All ${summary.features} features have room to grow`}
          {summary.average_percent !== undefined && ` · ${summary.average_percent}% average use`}
        </span>
      )}
      <UsageTable usage={usage} nextPlanFor={nextPlanFor} />
    </div>
  );
}

function PageSkeleton() {
  return (
    <div className="d-flex flex-column gap-4">
      <RectangleSkeleton height="5rem" />
      <RectangleSkeleton height="13rem" />
      <div className="bl-plans">
        {[...Array(3)].map((_, index) => (
          <RectangleSkeleton key={index} height="24rem" />
        ))}
      </div>
    </div>
  );
}
