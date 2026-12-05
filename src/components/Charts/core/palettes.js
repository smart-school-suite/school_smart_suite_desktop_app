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

export const resolvePalette = (colors) =>
  typeof colors === "string" ? CHART_PALETTES[colors] ?? [colors] : colors;
