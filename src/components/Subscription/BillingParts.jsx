/**
 * Small building blocks shared by the Subscription & Billing section,
 * styled only with the utility classes.
 */

import { BILLING_BUTTON, STATUS_DOT } from "../../utils/subscription/planDisplay";

export const PANEL = "bg-white border rounded-3";

/**
 * Borders: the app's .border is a fixed hairline (utility.css) and Bootstrap's
 * .border-top / -start / -bottom read --bs-border-color. ironBorder() sets
 * that variable (the section root sets Iron 200 for everything inside);
 * ironOutline() draws a full border in one Iron shade on an element that
 * does not use .border. SOLID_BORDER draws the width and style only, so a
 * border-* class sets the colour and hover-border-* classes can change it.
 */
export const ironBorder = (shade) => ({ "--bs-border-color": `var(--iron-${shade})` });
export const ironOutline = (shade) => ({ border: `1px solid ${shade === "transparent" ? "transparent" : `var(--iron-${shade})`}` });
export const SOLID_BORDER = { borderWidth: 1, borderStyle: "solid" };

/** Props for a section button: `primary` (app colour), `ghost` or `disabled`. */
export const buttonProps = (variant = "ghost", className = "") => ({
  className: `${BILLING_BUTTON[variant]} ${className}`.trim(),
  style: SOLID_BORDER,
});

/**
 * Square that holds a section icon: grey (`variant="grey"`, on white panels)
 * or white with a light border and a primary icon (`variant="white"`, on the page background).
 */
export function IconBox({ icon: BoxIcon, size = 16, variant = "grey" }) {
  const white = variant === "white";
  return (
    <span
      className={`d-grid flex-shrink-0 rounded-3 ${white ? "bg-white text-primary-600" : "bg-iron-100 text-iron-600"}`}
      style={{ width: "2rem", height: "2rem", placeItems: "center", ...(white ? ironOutline(200) : {}) }}
      aria-hidden="true"
    >
      <BoxIcon size={size} />
    </span>
  );
}

/**
 * A coloured dot and a word. `tone`: "success" (fern), "warning" (old lace),
 * "danger" (red, bold) or "muted" (hollow dot, grey text).
 */
export function StatusLabel({ tone = "success", children, className = "" }) {
  const dot = STATUS_DOT[tone] ?? STATUS_DOT.success;
  return (
    <span
      className={`d-inline-flex align-items-center gap-2 font-size-xs text-nowrap ${tone === "muted" ? "text-iron-500" : "text-iron-800"} ${tone === "danger" ? "fw-semibold" : "fw-medium"} ${className}`}
    >
      <span
        className={`d-inline-block rounded-circle flex-shrink-0 ${dot}`}
        style={{ width: "0.375rem", height: "0.375rem", ...(tone === "muted" ? ironOutline(400) : {}) }}
        aria-hidden="true"
      />
      {children}
    </span>
  );
}

/** Small uppercase label above a heading. */
export function Eyebrow({ icon: EyebrowIcon, children }) {
  return (
    <span className="d-inline-flex align-items-center gap-2 text-iron-500 text-uppercase fw-medium" style={{ fontSize: "0.6875rem", letterSpacing: "0.04em" }}>
      {EyebrowIcon && <EyebrowIcon size={12} aria-hidden="true" />}
      {children}
    </span>
  );
}

/** Large price with its currency and period. */
export function Price({ amount, currency, size = "1.5rem" }) {
  return (
    <span className="fw-semibold text-iron-800 text-nowrap" style={{ fontSize: size, lineHeight: 1.3, letterSpacing: "-0.02em" }}>
      {amount}
      <span className="font-size-xs fw-normal text-iron-500 ms-1" style={{ letterSpacing: 0 }}>
        {currency} / year
      </span>
    </span>
  );
}
