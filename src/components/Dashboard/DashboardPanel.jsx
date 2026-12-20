import NumberFlow from "@number-flow/react";
import { useSelector } from "react-redux";
import RectangleSkeleton from "../SkeletonPageLoader/RectangularSkeleton";
import T, { tr } from "../../i18n/T";

/** Height of a chart inside a panel (Chart.js needs a sized box). */
export const CHART_HEIGHT = "16rem";

const useDark = () => useSelector((state) => state.theme.darkMode);

/**
 * Chrome-style surfaces: a light Iron frame carries the label (like a
 * browser's toolbar) and a white inner surface holds the content.
 */
const useSurfaces = () => {
  const darkMode = useDark();
  return {
    darkMode,
    frame: `rounded-3 border p-1 ${darkMode ? "bg-iron-900" : "bg-iron-50"}`,
    inner: `rounded-2 border ${darkMode ? "dark-bg" : "bg-white"}`,
    strong: darkMode ? "text-iron-100" : "text-iron-800",
  };
};

/**
 * A dashboard card: title, optional description and legend (`aside`) on
 * the frame, the content on the white surface below. It takes its natural
 * height; panels in one row stretch to the tallest.
 */
export function DashboardPanel({ title, description, aside, children, className = "", bodyClassName = "" }) {
  const { frame, inner, strong } = useSurfaces();
  return (
    <section className={`h-100 d-flex flex-column ${frame} ${className}`}>
      {(title || aside) && (
        <div className="d-flex flex-row align-items-start justify-content-between gap-2 px-2 pt-1 pb-2">
          <div className="d-flex flex-column" style={{ minWidth: 0 }}>
            <span className={`fw-semibold font-size-sm ${strong}`}><T ns="dashboard">{title}</T></span>
            {description && <span className="font-size-xs text-iron-500"><T ns="dashboard">{description}</T></span>}
          </div>
          {aside}
        </div>
      )}
      <div className={`flex-grow-1 p-2 ${inner} ${bodyClassName}`} style={{ minHeight: 0 }}>
        {children}
      </div>
    </section>
  );
}

/** Placeholder while a panel's data loads. */
export function PanelSkeleton({ height = "20rem" }) {
  return <RectangleSkeleton width="100%" height={height} speed={1} />;
}

/** Shown inside a panel when its data failed to load. */
export function PanelError({ title, message = "We couldn't load this data. Try again in a moment." }) {
  return (
    <DashboardPanel title={title}>
      <div className="h-100 d-grid font-size-sm text-iron-500 text-center p-3" style={{ placeItems: "center", minHeight: "8rem" }}>
        <T ns="dashboard">{message}</T>
      </div>
    </DashboardPanel>
  );
}

/** Coloured dot and label for a chart legend. */
export function LegendDot({ color, label }) {
  return (
    <span className="d-inline-flex align-items-center gap-2 font-size-xs text-iron-600 text-nowrap">
      <span className="rounded-circle flex-shrink-0" style={{ width: "0.5rem", height: "0.5rem", background: color }} />
      <T ns="dashboard">{label}</T>
    </span>
  );
}

/** Dotted meter, filled to `percent` (0–100) in `color`, on an Iron track. */
export function DottedMeter({ percent = 0, color = "var(--primary-color-500)", label }) {
  const value = Math.max(0, Math.min(100, Number(percent) || 0));
  const dots = (fill) => `repeating-linear-gradient(90deg, ${fill} 0 2px, transparent 2px 4px)`;
  return (
    <div
      className="position-relative w-100"
      style={{ height: "0.375rem", background: dots("var(--iron-300)") }}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      aria-label={typeof label === "string" ? tr(label, { ns: "dashboard" }) : label}
    >
      <span className="position-absolute top-0 start-0 h-100" style={{ width: `${value}%`, background: dots(color) }} />
    </div>
  );
}

/**
 * One headline figure: the label and icon on the frame, the value on the
 * white surface, then an optional dotted meter and a short note.
 *
 *   <StatCard label="Total Students" icon={Users} value={1318} note="of 1,350 enrolled"
 *     meter={{ percent: 97.6, color: "var(--fern-500)", label: "Still enrolled" }} />
 */
export function StatCard({ label, icon: CardIcon, value, prefix, decimals = 0, note, meter }) {
  const { frame, inner, strong } = useSurfaces();
  return (
    <div className={`h-100 d-flex flex-column ${frame}`}>
      <div className="d-flex flex-row align-items-center justify-content-between gap-2 px-2 pt-1 pb-2">
        <span className="font-size-xs fw-medium text-iron-600 text-truncate"><T ns="dashboard">{label}</T></span>
        {CardIcon && <CardIcon size={14} strokeWidth={1.75} className="flex-shrink-0 text-iron-500" aria-hidden="true" />}
      </div>
      <div className={`flex-grow-1 d-flex flex-column gap-2 px-2 py-2 ${inner}`}>
        <span className={`fw-semibold text-nowrap ${strong}`} style={{ fontSize: "1.5rem", lineHeight: 1.2, letterSpacing: "-0.01em" }}>
          {prefix && <span className="font-size-xs fw-medium text-iron-500 me-1">{prefix}</span>}
          <NumberFlow
            value={Number(value) || 0}
            format={{ minimumFractionDigits: decimals, maximumFractionDigits: decimals }}
          />
        </span>
        {meter && <DottedMeter {...meter} />}
        {note && <span className="font-size-xs text-iron-500 mt-auto"><T ns="dashboard">{note}</T></span>}
      </div>
    </div>
  );
}

/**
 * A row of four headline figures (two per row on medium screens).
 *
 *   <StatCards isLoading={isLoading} error={error} items={[{ label, icon, value, ... }]} />
 */
export function StatCards({ items = [], isLoading, error }) {
  if (isLoading) {
    return (
      <div className="row g-2">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="col-12 col-md-6 col-xl-3">
            <PanelSkeleton height="7.5rem" />
          </div>
        ))}
      </div>
    );
  }
  if (error) return <PanelError message="We couldn't load these figures. Try again in a moment." />;
  return (
    <div className="row g-2">
      {items.map((item) => (
        <div key={item.label} className="col-12 col-md-6 col-xl-3">
          <StatCard {...item} />
        </div>
      ))}
    </div>
  );
}
