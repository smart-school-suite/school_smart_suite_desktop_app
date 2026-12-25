import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BarChart3, CalendarClock, Gauge, Headset, Layers, ShieldCheck, Zap } from "lucide-react";
import { useRef, useState } from "react";
import DrawerTrigger from "../../components/drawer/DrawerTrigger";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import BillingPlanCard from "../../components/Subscription/BillingPlanCard";
import PlanComparisonTable from "../../components/Subscription/PlanComparisonTable";
import RecommendationPanel from "../../components/Subscription/RecommendationPanel";
import UsageTable from "../../components/Subscription/UsageTable";
import EmptyState from "../../components/errors/EmptyState";
import { useGetPlanInsights } from "../../hooks/subscription/useGetPlanInsights";
import ChangePlanDrawer from "../../DrawerContent/Subscription/ChangePlanDrawer";
import PlanLimitsDrawer from "../../DrawerContent/Subscription/PlanLimitsDrawer";
import { IconBox, PANEL, StatusLabel, ironBorder, ironOutline } from "../../components/Subscription/BillingParts";
import { PLAN_PROMISES, SALES_CONTACT_URL, formatDate, formatMoney } from "../../utils/subscription/planDisplay";
import Button from "../../components/Buttons/Button";
import { DRAWER_SIZE } from "@/constants/ui";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";
const TABS = [
  { id: "plans", get label() { return tr("Plans"); } },
  { id: "usage", get label() { return tr("Usage & limits"); } },
  { id: "compare", get label() { return tr("Compare features"); } },
];

const PROMISE_ICONS = { zap: Zap, shield: ShieldCheck, chart: BarChart3 };

const SUBSCRIPTION_STATUS = {
  active: { get label() { return tr("Active"); }, tone: "success" },
  expired: { get label() { return tr("Expired"); }, tone: "danger" },
  cancelled: { get label() { return tr("Cancelled"); }, tone: "muted" },
  pending: { get label() { return tr("Pending"); }, tone: "muted" },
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
    <div className="h-100 d-flex flex-column text-iron-800 font-size-sm" style={ironBorder(200)}>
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
              title={translateServer(error?.response?.data?.errors?.title) ?? tr("We couldn't load your plans")}
              description={translateServer(error?.response?.data?.errors?.description) ?? tr("Check your connection and try again.")}
              actions={
                <Button onClick={() => refetch()}><T>Try again</T></Button>
              }
            />
          ) : !insights?.plans?.length ? (
            <EmptyState
              mascot="sad"
              height="60dvh"
              mascotHeight="7rem"
              title={tr("No plans available yet")}
              description={tr("There are no active plans for your country. Contact support and we'll set your school up.")}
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
    <header className="d-flex flex-row flex-wrap align-items-end justify-content-between gap-3">
      <div className="d-flex flex-column gap-1">
        <h1 className="m-0 font-size-lg fw-semibold text-iron-800"><T>Subscription & Billing</T></h1>
        <span className="text-iron-500"><T>Your plan, how your school uses it, and the plans that fit as you grow.</T></span>
      </div>
      {subscription && (
        <div className="d-flex flex-row align-items-center gap-3 font-size-xs text-iron-500">
          {status && <StatusLabel tone={status.tone} className="text-capitalize"><T>{status.label}</T></StatusLabel>}
          <span className="border-start align-self-stretch" aria-hidden="true" />
          <span>
            <strong className="fw-medium text-iron-700">{subscription.plan?.name}</strong> · renews {formatDate(subscription.end_date)}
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

      <section ref={plansRef} className="d-flex flex-column gap-3" aria-labelledby="billing-plans-title" style={{ scrollMarginTop: "0.5rem" }}>
        <div className="d-flex flex-row flex-wrap align-items-end justify-content-between gap-3">
          <div className="d-flex flex-column gap-1">
            <h2 id="billing-plans-title" className="m-0 font-size-md fw-semibold text-iron-800"><T>Plans</T></h2>
            <span className="text-iron-500">
              <T>Every plan includes the full Smart School Suite. Higher plans raise the limits you use the most.</T>
            </span>
          </div>
          <div className="d-inline-flex gap-1 p-1 rounded-3 bg-white" style={ironOutline(200)} role="tablist" aria-label={tr("Plan views")}>
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`billing-tab-${item.id}`}
                aria-selected={tab === item.id}
                aria-controls={`billing-panel-${item.id}`}
                onClick={() => setTab(item.id)}
                className={`d-inline-flex align-items-center gap-2 px-2 py-1 rounded-2 font-size-sm transition-all ${
                  tab === item.id
                    ? "bg-primary-50 text-primary-700 fw-medium"
                    : "bg-transparent text-iron-500 hover-bg-primary-50 hover-text-primary-600"
                }`}
                style={{ border: `1px solid ${tab === item.id ? "var(--primary-color-100)" : "transparent"}` }}
              >
                <T>{item.label}</T>
                {item.id === "usage" && summary?.at_risk > 0 && (
                  <span className="px-1 rounded-2 primary-background text-white fw-semibold text-center" style={{ minWidth: "1.25rem", fontSize: "0.6875rem", lineHeight: "1.125rem" }} aria-label={tr("{{at_risk}} near their limit", { at_risk: summary.at_risk })}>{summary.at_risk}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            role="tabpanel"
            id={`billing-panel-${tab}`}
            aria-labelledby={`billing-tab-${tab}`}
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

      <div className={`${PANEL} d-flex flex-row flex-wrap align-items-center justify-content-between gap-3 px-3 py-2`}>
        <div className="d-flex flex-row align-items-center gap-3" style={{ minWidth: 0 }}>
          <IconBox icon={Headset} />
          <div className="d-flex flex-column" style={{ minWidth: 0 }}>
            <span className="fw-semibold text-iron-800"><T>Need custom limits or several campuses?</T></span>
            <span className="font-size-xs text-iron-500"><T>Our team builds plans for large institutions and school groups.</T></span>
          </div>
        </div>
        <Button variant="secondary" href={SALES_CONTACT_URL}>
          <T>Talk to sales</T>
        </Button>
      </div>
    </>
  );
}

function Overview({ subscription, summary, renewalDue }) {
  const cells = [
    {
      icon: Layers,
      label: tr("Current plan"),
      value: subscription.plan?.name ?? "—",
      hint: tr("{{price}} / year", { price: formatMoney(subscription.plan?.price, subscription.plan?.currency) }),
    },
    {
      icon: CalendarClock,
      label: renewalDue ? tr("Renewal due") : tr("Renews on"),
      value: formatDate(subscription.end_date),
      hint: subscription.days_left !== null && subscription.days_left !== undefined ? tr("{{count}} days left", { count: subscription.days_left }) : undefined,
    },
    {
      icon: Gauge,
      label: tr("Near their limit"),
      value: summary?.at_risk ?? 0,
      suffix: tr("of {{count}} features", { count: summary?.features ?? 0 }),
      hint: summary?.at_risk ? tr("See Usage & limits") : tr("Everything has room to grow"),
    },
    {
      icon: BarChart3,
      label: tr("Busiest feature"),
      value: summary?.busiest ? `${summary.busiest.percent}%` : "—",
      hint: summary?.busiest?.name,
    },
  ];

  return (
    <div className={`${PANEL} row g-0 overflow-hidden`} role="list" aria-label={tr("Subscription overview")}>
      {cells.map(({ icon, label, value, suffix, hint }, index) => (
        <div
          key={label}
          className={`col-12 col-md-6 col-xl-3 d-flex flex-row align-items-start gap-3 px-3 py-2 ${index > 0 ? "border-start" : ""}`}
          role="listitem"
          style={{ minWidth: 0 }}
        >
          <IconBox icon={icon} />
          <div className="d-flex flex-column" style={{ minWidth: 0 }}>
            <span className="font-size-xs text-iron-500"><T>{label}</T></span>
            <span className="font-size-md fw-semibold text-iron-800 text-truncate" title={typeof value === "string" ? value : undefined}>
              {value}
              {suffix && <span className="font-size-xs fw-normal text-iron-500 ms-1">{suffix}</span>}
            </span>
            {hint && <span className="font-size-xs text-iron-500 text-truncate" title={hint}>{hint}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}

function ChangePlanButton({ mode, plan, currentPlan, subscription, focusKeys, label, primary = true }) {
  return (
    <DrawerTrigger
      className="w-100"
      title={mode === "renew" ? tr("Renew {{name}}", { name: plan?.name }) : tr("Upgrade to {{name}}", { name: plan?.name })}
      placement="right"
      size={DRAWER_SIZE.MD}
      drawerChildren={ChangePlanDrawer}
      drawerData={{ mode, plan, currentPlan, subscription, focusKeys }}
      closeOnOutsideClick={false}
    >
      <Button variant={primary ? "pressable" : "secondary"} block title={label}>
        <span className="text-truncate">{label}</span>
      </Button>
    </DrawerTrigger>
  );
}

function RecommendationActions({ recommendation, plan, currentPlan, subscription, focusKeys, showTab }) {
  if (!recommendation) return null;
  const target = plan ?? recommendation.plan;
  const secondary = (label, id) => (
    <Button variant="secondary" block onClick={() => showTab(id)}>
      {label}
    </Button>
  );

  switch (recommendation.type) {
    case "upgrade":
      return (
        <>
          <ChangePlanButton mode="upgrade" plan={target} currentPlan={currentPlan} subscription={subscription} focusKeys={focusKeys} label={recommendation.cta_text} />
          {secondary(tr("Compare plans"), "compare")}
        </>
      );
    case "renew":
      return (
        <>
          <ChangePlanButton mode="renew" plan={target} currentPlan={currentPlan} subscription={subscription} focusKeys={focusKeys} label={recommendation.cta_text} />
          {secondary(tr("See bigger plans"), "plans")}
        </>
      );
    case "top_plan":
      return (
        <>
          <Button block href={SALES_CONTACT_URL}>
            {recommendation.cta_text}
          </Button>
          {secondary(tr("See usage"), "usage")}
        </>
      );
    default:
      return (
        <>
          <Button block onClick={() => showTab("plans")}>
            {recommendation.cta_text ?? tr("Compare plans")}
          </Button>
          {subscription && secondary(tr("See usage"), "usage")}
        </>
      );
  }
}

function PlansPanel({ plans, currentPlan, subscription, renewalDue, focusKeys }) {
  return (
    <div className="d-flex flex-column gap-4">
      <div className="row g-3">
        {plans.map((plan) => (
          <div key={plan.id} className="col-12 col-lg-6 col-xxl-4">
          <BillingPlanCard
            key={plan.id}
            plan={plan}
            currentPlan={currentPlan}
            focusKeys={focusKeys}
            cta={<PlanCta plan={plan} currentPlan={currentPlan} subscription={subscription} renewalDue={renewalDue} focusKeys={focusKeys} />}
            details={
              plan.features?.length > 0 && (
                <DrawerTrigger
                  className=""
                  title={tr("{{name}} limits", { name: plan.name })}
                  placement="right"
                  size={DRAWER_SIZE.MD}
                  drawerChildren={PlanLimitsDrawer}
                  drawerData={{ plan, monochrome: true }}
                >
                  <button type="button" className="border-0 bg-transparent p-0 font-size-xs text-iron-500 hover-text-primary-600 transition-all">
                    See all {plan.features.length} limits
                  </button>
                </DrawerTrigger>
              )
            }
          />
          </div>
        ))}
      </div>

      <ul className="row g-3 list-unstyled m-0">
        {PLAN_PROMISES.map((promise) => (
          <li key={promise.title} className="col-12 col-lg-4 d-flex flex-row align-items-start gap-3">
            <IconBox icon={PROMISE_ICONS[promise.icon]} variant="white" />
            <span className="d-flex flex-column">
              <span className="fw-medium text-iron-800">{promise.title}</span>
              <span className="font-size-xs text-iron-500">{promise.description}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PlanCta({ plan, currentPlan, subscription, renewalDue, focusKeys }) {
  const props = { plan, currentPlan, subscription, focusKeys };

  if (plan.action === "current") {
    return renewalDue ? (
      <ChangePlanButton mode="renew" label={tr("Renew plan")} {...props} />
    ) : (
      <Button variant="secondary" block disabled>
        <T>Your current plan</T>
      </Button>
    );
  }
  if (plan.action === "upgrade") {
    return <ChangePlanButton mode="upgrade" label={tr("Upgrade to {{name}}", { name: plan.name })} primary={plan.is_recommended} {...props} />;
  }
  return (
    <Button variant="secondary" block disabled title={tr("Downgrades are handled by our support team")}>
      {plan.action === "downgrade" ? tr("Below your current plan") : tr("Available at sign-up")}
    </Button>
  );
}

function UsagePanel({ usage, summary, plans, currentPlan }) {
  if (!usage.length) {
    return (
      <EmptyState
        mascot="empty"
        height="16rem"
        mascotHeight="6rem"
        title={tr("No usage to show yet")}
        description={tr("Usage appears here once your school has an active subscription.")}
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
        <span className="font-size-xs text-iron-500">
          {summary.at_risk > 0
            ? tr("{{at_risk}} of {{features}} features are near their limit", { at_risk: summary.at_risk, features: summary.features })
            : tr("All {{features}} features have room to grow", { features: summary.features })}
          {summary.average_percent !== undefined && tr(" · {{percent}}% average use", { percent: summary.average_percent })}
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
      <div className="row g-3">
        {[...Array(3)].map((_, index) => (
          <div key={index} className="col-12 col-lg-6 col-xxl-4">
            <RectangleSkeleton height="24rem" />
          </div>
        ))}
      </div>
    </div>
  );
}
