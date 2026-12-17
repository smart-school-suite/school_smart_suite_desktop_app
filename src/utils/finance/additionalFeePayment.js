import { paymentMethods } from "../../data/data";
import { formatNumber } from "../functions";

/** Helpers shared by the single and bulk Pay Additional Fee drawers. */

const LAST_METHOD_KEY = "sss:additional-fee:last-payment-method";
const COMMON_METHODS = ["cash", "bank_transfer"];

export const toCents = (value) => Math.round(Number(value) * 100);

export const formatMoney = (value, currency = "") =>
  `${formatNumber(value, Number.isInteger(Number(value)) ? 0 : 2)} ${currency}`.trim();

/** What a fee row still owes: the API's balance, else amount minus amount paid. */
export const feeBalance = (fee) => {
  if (fee?.balance !== undefined && fee?.balance !== null) {
    return Math.max(0, Number(fee.balance) || 0);
  }
  return Math.max(0, (Number(fee?.amount) || 0) - (Number(fee?.amount_paid) || 0));
};

export const readLastMethod = () => {
  try {
    const value = localStorage.getItem(LAST_METHOD_KEY);
    return paymentMethods.some((m) => m.value === value) ? value : null;
  } catch {
    return null;
  }
};

export const rememberMethod = (method) => {
  try {
    if (method) localStorage.setItem(LAST_METHOD_KEY, method);
  } catch {
    // Storage unavailable: nothing is remembered.
  }
};

/** Up to three methods: the last one used first, then common ones. */
export const quickPayMethods = (lastMethod) =>
  [lastMethod, ...COMMON_METHODS, ...paymentMethods.map((m) => m.value)]
    .filter((value, index, all) => value && all.indexOf(value) === index)
    .map((value) => paymentMethods.find((m) => m.value === value))
    .filter(Boolean)
    .slice(0, 3)
    .map((method) => ({ ...method, isLastUsed: method.value === lastMethod }));

/** Round to two significant figures: 3,750 → 3,800, 1,875 → 1,900. */
export const roundNicely = (value) => {
  if (value <= 0) return 0;
  const step = Math.max(1, 10 ** (Math.floor(Math.log10(value)) - 1));
  return Math.round(value / step) * step;
};

/** Shares of a balance offered as suggestions: all of it, about half, about a quarter. */
export const SHARES = [
  { key: "full", label: "Full", fraction: 1 },
  { key: "half", label: "Half", fraction: 0.5 },
  { key: "quarter", label: "Quarter", fraction: 0.25 },
];

/** The amount a share of a balance comes to: the exact balance for full, else rounded. */
export const shareOf = (balance, fraction) => {
  if (balance <= 0) return 0;
  if (fraction >= 1) return balance;
  const value = roundNicely(balance * fraction);
  return value > 0 && value < balance ? value : 0;
};

/** The full balance, then about a half and a quarter of it, without repeats. */
export const buildAmountSuggestions = (balance) =>
  SHARES.map(({ key, fraction }) => ({ key, value: shareOf(balance, fraction), isFull: key === "full" }))
    .filter(({ value }) => value > 0)
    .filter((item, index, all) => all.findIndex((other) => other.value === item.value) === index);

/** The look of a suggestion chip: one class string for every chip in both drawers. */
export const chipClassName = (active) =>
  `rounded-pill d-inline-flex align-items-center gap-1 border-0 fw-normal px-2 py-1 font-size-sm pointer-cursor ${
    active ? "primary-background-100 color-primary" : "bg-iron-100 text-iron-500"
  }`;

export const SECTION_HEADING_CLASS = "font-size-xs fw-semibold text-iron-500 text-uppercase";
