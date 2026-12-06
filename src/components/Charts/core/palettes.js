// Named colour ramps for charts, built from the app's colour scales
// (primary, fern, old-lace…). Use a name (`colors="mint"`) or pass your own
// array of hex stops. Ramps run from the start of a chart to its end.
export const CHART_PALETTES = {
  // Teal into soft mint: the default gauge look.
  mint: ["#14a89a", "#3cc5ad", "#8fe0c4"],
  // Brand sky blue.
  primary: ["#0284c7", "#0ea7e9", "#7dd4fc"],
  ocean: ["#0369a1", "#0ea7e9", "#2dd4bf"],
  // Score / performance blue.
  cobalt: ["#4a6cf0", "#5f7ff5"],
  // Savings / goal green.
  emerald: ["#16a865", "#2cc27a"],
  success: ["#2c692d", "#45a245", "#9dd89d"],
  warning: ["#b64f18", "#ea8125", "#f4c17d"],
  danger: ["#b42318", "#f04438", "#fda29b"],
  violet: ["#5b21b6", "#8b5cf6", "#c4b5fd"],
  // Low is bad, high is good (payment rate, attendance, pass rate…).
  health: ["#f04438", "#f5b40b", "#45a245"],
  // Low is good, high is bad (dropout rate, absences, debt…).
  risk: ["#45a245", "#f5b40b", "#f04438"],

  // Sequential ramps for heatmaps and density charts: light (low) → dark (high).
  blues: ["#dfe6fb", "#a9bbf4", "#6f8cf0", "#3e64e6", "#1b45d6"],
  greens: ["#e3f5e3", "#9dd89d", "#5cb85c", "#348534", "#224523"],
  skies: ["#e0f2fe", "#7dd4fc", "#0ea7e9", "#0369a1", "#083049"],
  oranges: ["#fdf3e2", "#f4c17d", "#ea8125", "#b64f18", "#753619"],
  purples: ["#ede9fe", "#c4b5fd", "#8b5cf6", "#6d28d9", "#4c1d95"],
  reds: ["#fee4e2", "#fda29b", "#f04438", "#b42318", "#7a271a"],
};

// Distinct colours for separate series (lines, bars, slices), in order.
// Picked to stay apart from each other on white and on dark cards.
export const SERIES_COLORS = ["#4f6bed", "#2ec4b6", "#f5a524", "#e85d9e", "#8b5cf6", "#22a06b", "#f97316", "#0ea7e9"];

// Slice colours for DonutChart: indigo and lavender around the app's sky blue
// (--primary-color-500 / -300 / -700 / -400). Hex values because charts mix
// colours in JS; neighbours alternate dark and light so slices stay apart.
export const DONUT_COLORS = ["#4f46e5", "#0ea7e9", "#8b85f0", "#7dd4fc", "#036aa1", "#c4c1f8", "#38bff8", "#312e81"];

// Dark-mode versions of the sequential ramps. On a dark surface low values
// should fade into the background and high values glow, so these run from a
// dim shade (low) to a bright one (high) instead of light → dark.
export const CHART_PALETTES_DARK = {
  blues: ["#1d2748", "#22378a", "#2f55d4", "#6584f2", "#a9bbf7"],
  greens: ["#16301a", "#1f5c27", "#2f8a3a", "#56b356", "#a6dca6"],
  skies: ["#0b2533", "#0a4f73", "#0284c7", "#38bff8", "#bae7fd"],
  oranges: ["#33170b", "#7a3518", "#c85f19", "#ef9d48", "#f9dbaf"],
  purples: ["#25124d", "#4c1d95", "#7c3aed", "#a78bfa", "#ddd6fe"],
  reds: ["#3a1210", "#7f1d1d", "#d92d20", "#f97066", "#fecdca"],
};

/** A palette name (or hex stops) → hex stops; `dark` picks the dark-mode ramp when there is one. */
export const resolvePalette = (colors, { dark = false } = {}) => {
  if (typeof colors !== "string") return colors;
  return (dark && CHART_PALETTES_DARK[colors]) || CHART_PALETTES[colors] || [colors];
};
