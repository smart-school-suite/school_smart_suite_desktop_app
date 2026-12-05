// Charts for the desktop app. Import from here:
//   import { GaugeChart, GaugeCard } from "@/components/Charts";
// One folder per chart type (Gauge/, later Bar/, Line/…); shared pieces in core/.
export * from "./core";
export { GaugeChart, GaugeCard, GoalGauge, ScoreGauge } from "./Gauge";
