// Display helpers for the subscription page (pages/settings/Subscriptions.jsx).

export const formatMoney = (value, currency) => {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  const formatted = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount);
  return currency ? `${formatted} ${currency}` : formatted;
};

export const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

/** "Unlimited", "Included", "—" or the number. */
export const formatLimit = (feature) => {
  if (!feature) return "—";
  if (feature.limit_type === "boolean") return feature.value ? "Included" : "—";
  if (feature.unlimited) return "Unlimited";
  return new Intl.NumberFormat("en-US").format(feature.value ?? 0);
};

// Recommendation type → the panel's label and the plan it shows.
export const RECOMMENDATION_LOOK = {
  upgrade: { eyebrow: "Recommendation", planLabel: "Recommended plan" },
  start: { eyebrow: "Recommendation", planLabel: "Recommended plan" },
  renew: { eyebrow: "Renewal due", planLabel: "Your plan" },
  stay: { eyebrow: "Plan health", planLabel: "Your plan" },
  top_plan: { eyebrow: "Beyond your plan", planLabel: "Your plan" },
};

// Usage status → wording and how loudly the status reads.
export const USAGE_STATUS = {
  healthy: { label: "Healthy", tone: "success" },
  unlimited: { label: "Unlimited", tone: "success" },
  included: { label: "Included", tone: "success" },
  warning: { label: "Near limit", tone: "warning" },
  critical: { label: "Almost full", tone: "danger" },
  exceeded: { label: "Over limit", tone: "danger" },
  locked: { label: "Not included", tone: "muted" },
};

export const usageStatus = (status) => USAGE_STATUS[status] ?? USAGE_STATUS.healthy;

/**
 * The features a plan card leads with: gains on the features the school uses
 * most (`focusKeys`, busiest first), then the biggest other gains, then the rest.
 */
export const planGains = (plan, max = 4, focusKeys = []) => {
  const features = plan?.features ?? [];
  const focus = (feature) => {
    const index = focusKeys.indexOf(feature.key);
    return index === -1 ? Infinity : index;
  };
  const size = (feature) => (feature.unlimited ? 1e9 : feature.multiplier ?? 0);
  const ups = features
    .filter((f) => f.change === "up")
    .sort((a, b) => focus(a) - focus(b) || size(b) - size(a));
  const rest = features.filter((f) => f.change !== "up").sort((a, b) => focus(a) - focus(b));
  return [...ups, ...rest].slice(0, max);
};

// Why schools pay for a plan, shown under the plans grid.
export const PLAN_PROMISES = [
  { icon: "zap", title: "Limits that grow with you", description: "Every plan up the ladder raises the limits of the features you use most." },
  { icon: "shield", title: "No interruptions", description: "Upgrades apply instantly and keep all your data, settings and history." },
  { icon: "chart", title: "Recommendations from your usage", description: "We watch how your school uses each feature and suggest a plan only when it pays off." },
];

// Where "Talk to sales" goes (contact listed in the README).
export const SALES_CONTACT_URL = "mailto:eduamange@info.com?subject=Custom%20plan%20for%20our%20school";

// ---------------------------------------------------------------------------
// Sign-up plans (pages/Signup/SubcriptionPlans.jsx)
//
// `plan/country/{id}` returns raw plans with `plan_feature` rows. These helpers
// read them into the shape PlanCard uses (same rules as the API's
// PlanRecommendationService), each tier compared with the one below it.
// ---------------------------------------------------------------------------

const parseValue = (value) => {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
};

/** A numeric limit, or null for unlimited (no limit, negative or `{unlimited: true}`). */
const limitOf = (raw) => {
  let value = parseValue(raw);
  if (value && typeof value === "object") {
    if (value.unlimited) return null;
    value = value.limit ?? value.value ?? null;
  }
  if (value === null || value === "" || typeof value === "boolean") return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? Math.trunc(number) : null;
};

const isEnabled = (raw) => {
  const value = parseValue(raw);
  if (value && typeof value === "object") return Boolean(value.enabled ?? value.value ?? false);
  return Boolean(value);
};

const readFeature = (planFeature) => {
  const { feature } = planFeature;
  const type = String(planFeature.type ?? feature.limit_type ?? "integer").toLowerCase();
  const base = { key: feature.key ?? feature.id, name: feature.name, description: feature.description };
  if (type === "boolean") {
    return { ...base, limit_type: "boolean", value: isEnabled(planFeature.value), unlimited: false };
  }
  const limit = limitOf(planFeature.value);
  return { ...base, limit_type: type, value: limit, unlimited: limit === null };
};

/** How a feature changes from the tier below (`null` for the first tier). */
const compareWith = (feature, below, hasBelow) => {
  if (!hasBelow) return { change: null, multiplier: null };
  if (feature.limit_type === "boolean") {
    const before = below ? Boolean(below.value) : false;
    return { change: feature.value === before ? "same" : feature.value ? "up" : "down", multiplier: null };
  }
  if (!below) return { change: "up", multiplier: null };
  const limit = feature.value;
  const previous = below.value;
  let change;
  if (limit === previous) change = "same";
  else if (limit === null) change = "up";
  else if (previous === null) change = "down";
  else change = limit > previous ? "up" : "down";
  const multiplier = limit === null || previous === null || previous <= 0 ? null : Math.round((limit / previous) * 10) / 10;
  return { change, multiplier };
};

export const toSignupPlans = (plans = []) => {
  const sorted = [...plans].sort((a, b) => Number(a.price) - Number(b.price));
  const popular = sorted.findIndex((plan) => plan.key === "professional.plan");
  const featuredIndex = popular !== -1 ? popular : Math.floor((sorted.length - 1) / 2);

  const result = [];
  sorted.forEach((raw, index) => {
    const below = result[index - 1] ?? null;
    const belowByKey = new Map((below?.features ?? []).map((feature) => [feature.key, feature]));
    const features = (raw.plan_feature ?? [])
      .filter((planFeature) => planFeature.feature && planFeature.feature.status !== "inactive")
      .map(readFeature)
      .map((feature) => ({ ...feature, ...compareWith(feature, belowByKey.get(feature.key), Boolean(below)) }));
    const price = Number(raw.price) || 0;

    result.push({
      id: raw.id,
      key: raw.key,
      name: raw.name,
      description: raw.description,
      price,
      currency: raw.country?.currency ?? null,
      max_plan: Boolean(raw.max_plan) || index === sorted.length - 1,
      tier: index + 1,
      monthly_price: Math.round((price / 12) * 100) / 100,
      price_delta: null,
      is_current: false,
      is_recommended: false,
      is_popular: index === featuredIndex,
      is_featured: index === featuredIndex,
      below_name: below?.name ?? null,
      features,
      raw,
    });
  });
  return result;
};

// Reassurances under the sign-up plans grid.
export const SIGNUP_PROMISES = [
  { icon: "lock", title: "Secure checkout", description: "Pay with the methods available in your country." },
  { icon: "zap", title: "Upgrade any time", description: "Move up a plan later and keep all your data." },
  { icon: "headset", title: "Real people to help", description: "Our team helps you set up your school." },
];

// Buttons for the Subscription & Billing section, built from the utility classes.
// Use buttonProps() from components/Subscription/BillingParts, which also draws the border.
const BUTTON_BASE = "d-inline-flex align-items-center justify-content-center gap-2 rounded-3 font-size-sm fw-medium px-3 py-2 text-nowrap text-decoration-none transition-all";
export const BILLING_BUTTON = {
  primary: `${BUTTON_BASE} border-primary-500 primary-background text-white hover-bg-primary-600 hover-border-primary-600`,
  ghost: `${BUTTON_BASE} border-iron-200 bg-transparent text-iron-700 hover-bg-primary-50 hover-border-primary-200 hover-text-primary-700`,
  disabled: `${BUTTON_BASE} border-iron-200 bg-iron-100 text-iron-400`,
};

// Usage status → the meter's fill colour.
export const USAGE_FILL = {
  healthy: "bg-fern-500",
  warning: "bg-old-lace-400",
  critical: "bg-red-400",
  exceeded: "bg-red-500",
  unlimited: "bg-fern-200",
};

// Status tone → the dot beside a status word.
export const STATUS_DOT = {
  success: "bg-fern-500",
  warning: "bg-old-lace-400",
  danger: "bg-red-500",
  muted: "bg-transparent",
};
