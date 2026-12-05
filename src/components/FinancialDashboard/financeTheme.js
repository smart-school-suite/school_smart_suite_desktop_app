import { ClipboardCheck, GraduationCap, Layers } from "lucide-react";

// Colours of the Financial dashboard: the SSS blue for tuition (the largest
// source), two calm companions for the other fees, orange for spending.
export const FEE_STYLE = {
  tuition: { color: "#0ea7e9", tint: "#e6f6fd", icon: GraduationCap, short: "Tuition" },
  registration: { color: "#14b8a6", tint: "#e3f7f4", icon: ClipboardCheck, short: "Registration" },
  additional: { color: "#8b7cf6", tint: "#efedfe", icon: Layers, short: "Additional" },
};

export const SPEND_COLOR = "#f97316";
export const SPEND_TINT = "#fff1e7";
export const NEUTRAL_LINE = "#c3ccd3";

// Section anchors, used by the highlights to jump to the right place.
export const SECTION_IDS = {
  revenue: "fin-revenue",
  collection: "fin-collection",
  expenditure: "fin-expenditure",
  position: "fin-position",
};

export const formatPercent = (value, digits = 1) => (Number.isFinite(value) ? `${value.toFixed(digits)}%` : "—");
