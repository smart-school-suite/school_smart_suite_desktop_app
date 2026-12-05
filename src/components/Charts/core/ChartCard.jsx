import { CircleAlert, RotateCw } from "lucide-react";
import { useSelector } from "react-redux";
import ChartMenu from "./ChartMenu";

/**
 * White card that frames any chart: title, optional subtitle, "⋯" menu or
 * custom actions, the chart, and a footer. It also owns the states every
 * chart card needs, checked in this order:
 *
 *   error → `error` (true, a message, or { title, message }) with a Retry button when `onRetry` is given
 *   empty → `empty` (true or a message) when there is no data to plot
 *   content (loading is drawn by the chart itself so the card keeps its shape)
 *
 *   <ChartCard title="Attendance" menu={[…]} footer={…}>
 *     <GaugeChart … />
 *   </ChartCard>
 */
export default function ChartCard({
  title,
  subtitle,
  menu,
  actions,
  footer,
  error,
  onRetry,
  empty,
  children,
  className = "",
  bodyClassName = "",
  style,
}) {
  const darkMode = useSelector((state) => state.theme?.darkMode);
  const hasHeader = title || subtitle || actions || menu?.length;

  let body = children;
  if (error) {
    const { title: errorTitle = "Couldn't load this chart", message = "Check your connection and try again." } =
      typeof error === "object" ? error : { message: typeof error === "string" ? error : undefined };
    body = (
      <div className="sss-chart-card__state" role="alert">
        <CircleAlert size={22} className="sss-chart-card__state-icon sss-chart-card__state-icon--error" aria-hidden="true" />
        <span className="fw-semibold font-size-sm">{errorTitle}</span>
        <span className="sss-chart-card__muted font-size-xs">{message}</span>
        {onRetry && (
          <button type="button" className="sss-chart-card__retry" onClick={onRetry}>
            <RotateCw size={13} aria-hidden="true" /> Retry
          </button>
        )}
      </div>
    );
  } else if (empty) {
    body = (
      <div className="sss-chart-card__state">
        <span className="fw-semibold font-size-sm">Nothing to show yet</span>
        <span className="sss-chart-card__muted font-size-xs">
          {typeof empty === "string" ? empty : "Data will appear here once it is recorded."}
        </span>
      </div>
    );
  }

  return (
    <section className={`sss-chart-card ${darkMode ? "sss-chart-card--dark" : ""} ${className}`} style={style}>
      {hasHeader && (
        <header className="sss-chart-card__header">
          <div className="d-flex flex-column" style={{ minWidth: 0 }}>
            {title && <h3 className="sss-chart-card__title text-truncate" title={typeof title === "string" ? title : undefined}>{title}</h3>}
            {subtitle && <span className="sss-chart-card__muted font-size-xs">{subtitle}</span>}
          </div>
          {(actions || menu?.length) && (
            <div className="d-flex flex-row align-items-center gap-1 flex-shrink-0">
              {actions}
              {menu?.length > 0 && <ChartMenu items={menu} ariaLabel={typeof title === "string" ? `${title} options` : undefined} />}
            </div>
          )}
        </header>
      )}
      <div className={`sss-chart-card__body ${bodyClassName}`}>{body}</div>
      {footer && !error && !empty && <footer className="sss-chart-card__footer">{footer}</footer>}
    </section>
  );
}
