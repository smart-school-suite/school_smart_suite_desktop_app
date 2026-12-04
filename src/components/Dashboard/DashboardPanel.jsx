import NumberFlow from "@number-flow/react";
import { useSelector } from "react-redux";
import RectangleSkeleton from "../SkeletonPageLoader/RectangularSkeleton";

/** Height of a chart inside a panel (Chart.js needs a sized box). */
export const CHART_HEIGHT = "16rem";

const useDark = () => useSelector((state) => state.theme.darkMode);

/**
 * A dashboard card: title, optional description and legend (`aside`), then
 * the content. It takes its natural height; panels in one row stretch to
 * the tallest.
 */
export function DashboardPanel({ title, description, aside, children, className = "", bodyClassName = "" }) {
  const darkMode = useDark();
  return (
    <section className={`h-100 d-flex flex-column gap-2 p-2 rounded-4 border ${darkMode ? "dark-bg" : "bg-white"} ${className}`}>
      {(title || aside) && (
        <div className="d-flex flex-row align-items-start justify-content-between gap-2 px-1 pt-1">
          <div className="d-flex flex-column" style={{ minWidth: 0 }}>
            <span className={`fw-semibold font-size-sm ${darkMode ? "text-iron-100" : "text-iron-800"}`}>{title}</span>
            {description && <span className="font-size-xs text-iron-500">{description}</span>}
          </div>
          {aside}
        </div>
      )}
      <div className={`flex-grow-1 ${bodyClassName}`} style={{ minHeight: 0 }}>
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
        {message}
      </div>
    </DashboardPanel>
  );
}

/** Coloured dot and label for a chart legend. */
export function LegendDot({ color, label }) {
  return (
    <span className="d-inline-flex align-items-center gap-2 font-size-xs text-iron-600 text-nowrap">
      <span className="rounded-circle flex-shrink-0" style={{ width: "0.5rem", height: "0.5rem", background: color }} />
      {label}
    </span>
  );
}

const STAT_TONES = [
  "bg-primary-50 text-primary-600",
  "bg-old-lace-50 text-old-lace-700",
  "bg-fern-50 text-fern-600",
];

/**
 * A row of three headline numbers.
 *
 *   <StatCards isLoading={isLoading} error={error}
 *     items={[{ label: "Total Expenses", value: 1200, prefix: "XAF", icon: <ExpensesIconFilled /> }]} />
 */
export function StatCards({ items = [], isLoading, error }) {
  const darkMode = useDark();
  if (isLoading) {
    return (
      <div className="row g-2">
        {[0, 1, 2].map((index) => (
          <div key={index} className="col-12 col-md-4">
            <PanelSkeleton height="4.5rem" />
          </div>
        ))}
      </div>
    );
  }
  if (error) return <PanelError message="We couldn't load these figures. Try again in a moment." />;
  return (
    <div className="row g-2">
      {items.map((item, index) => (
        <div key={item.label} className="col-12 col-md-4">
          <div className={`h-100 d-flex flex-row align-items-center gap-2 p-2 rounded-4 border ${darkMode ? "dark-bg" : "bg-white"}`}>
            <span
              className={`d-grid flex-shrink-0 rounded-3 ${STAT_TONES[index % STAT_TONES.length]}`}
              style={{ width: "2.5rem", height: "2.5rem", placeItems: "center" }}
              aria-hidden="true"
            >
              {item.icon}
            </span>
            <div className="d-flex flex-column" style={{ minWidth: 0 }}>
              <span className="font-size-xs text-iron-500 text-truncate">{item.label}</span>
              <span className={`fw-semibold text-nowrap ${darkMode ? "text-iron-100" : "text-iron-800"}`} style={{ fontSize: "1.25rem", lineHeight: 1.3 }}>
                {item.prefix && <span className="font-size-xs fw-medium text-iron-500 me-1">{item.prefix}</span>}
                <NumberFlow value={Number(item.value) || 0} />
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
