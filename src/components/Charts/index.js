// Charts for the desktop app. Import from here:
//   import { GaugeChart, HeatmapChart } from "@/components/Charts";
// One folder per chart type (Gauge/, Heatmap/, later Bar/, Line/…); shared pieces in core/.
export * from "./core";
export { GaugeChart, GaugeCard, GoalGauge, ScoreGauge } from "./Gauge";
export { HeatmapChart, CalendarHeatmap, buildHeatmapData, buildCalendar, MONTHS_SHORT, WEEKDAYS_SHORT } from "./Heatmap";
