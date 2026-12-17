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

/*
 * What an update may change, by what was paid (the API enforces the same):
 *   nothing paid  -> everything
 *   partly paid   -> not the category (receipts name it); amount >= paid
 *   fully paid    -> only the reason
 * The API sends `locked_fields`; older rows fall back to amount_paid.
 */
const API_LOCK_KEYS = { additionalfee_category_id: "category", amount: "amount", due_date: "due_date" };

/** { category?, amount?, due_date? } -> why each is locked for this fee. */
export const feeLocks = (fee) => {
  if (fee?.locked_fields && typeof fee.locked_fields === "object") {
    return Object.fromEntries(
      Object.entries(fee.locked_fields)
        .filter(([key]) => API_LOCK_KEYS[key])
        .map(([key, why]) => [API_LOCK_KEYS[key], why]),
    );
  }
  const paid = Number(fee?.amount_paid) || 0;
  if (paid <= 0) return {};
  const locks = { category: "Payments were recorded against this category." };
  if (toCents(paid) >= toCents(fee?.amount)) {
    locks.amount = "The fee is fully paid.";
    locks.due_date = "The fee is fully paid.";
  }
  return locks;
};

/** The status a fee of `amount` with `paid` paid would have (as the API computes it). */
export const statusAfter = (amount, paid, currentStatus) => {
  if (paid > 0 && toCents(paid) >= toCents(amount)) return "paid";
  if (paid > 0) return "partially_paid";
  return currentStatus === "due" ? "due" : "unpaid";
};
