import Button from "../Buttons/Button";
import RectangleSkeleton from "../SkeletonPageLoader/RectangularSkeleton";
import { SECTION_HEADING_CLASS } from "../../utils/finance/additionalFeePayment";
import T from "../../i18n/T";

export const hasText = (html) => Boolean(String(html ?? "").replace(/<[^>]*>/g, "").trim());

export function Fact({ label, value, last = false }) {
  return (
    <div
      className={`d-flex flex-column gap-1 p-2 flex-grow-1 overflow-hidden ${last ? "" : "border-end"}`}
      style={{ flexBasis: 0 }}
    >
      <span className="font-size-xs text-iron-500 text-truncate">{label}</span>
      <span className="font-size-sm fw-semibold text-truncate">{value ?? "—"}</span>
    </div>
  );
}

export function Section({ title, aside, children }) {
  return (
    <section className="d-flex flex-column gap-2">
      <div className="d-flex flex-row align-items-center justify-content-between">
        <span className={SECTION_HEADING_CLASS}>{title}</span>
        {aside}
      </div>
      {children}
    </section>
  );
}

export function Card({ children, padded = false, className = "" }) {
  return <div className={`border rounded-3 d-flex flex-column ${padded ? "gap-2 p-2" : ""} ${className}`}>{children}</div>;
}

export function EmptyLine({ children }) {
  return <span className="border rounded-3 p-2 text-iron-500">{children}</span>;
}

/** `media` (e.g. a person's photo) takes the place of the icon. */
export function HeaderCard({ icon: HeaderIcon, media, title, subtitle, badge, facts = [] }) {
  return (
    <section className="border rounded-3 d-flex flex-column">
      <div className="d-flex flex-row align-items-center gap-2 p-2">
        {media ?? (
          <span
            className="d-grid flex-shrink-0 rounded-3 bg-primary-100 text-primary-600"
            style={{ width: "3.25rem", height: "3.25rem", placeItems: "center" }}
            aria-hidden="true"
          >
            <HeaderIcon size={22} strokeWidth={1.75} />
          </span>
        )}
        <div className="d-flex flex-column gap-1 overflow-hidden flex-grow-1">
          <span className="fs-6 fw-semibold text-truncate" title={typeof title === "string" ? title : undefined}>
            {title || "—"}
          </span>
          {subtitle && <span className="font-size-xs text-iron-500 text-truncate">{subtitle}</span>}
        </div>
        {badge && <span className="flex-shrink-0">{badge}</span>}
      </div>
      {facts.length > 0 && (
        <div className="d-flex flex-row border-top">
          {facts.map((fact, index) => (
            <Fact key={fact.label} label={fact.label} value={fact.value} last={index === facts.length - 1} />
          ))}
        </div>
      )}
    </section>
  );
}

export function ShareRow({ label, hint, count, total, last = false }) {
  const percent = total ? Math.round((count / total) * 100) : 0;
  return (
    <div className={`d-flex flex-column gap-1 p-2 ${last ? "" : "border-bottom"}`}>
      <div className="d-flex flex-row align-items-center justify-content-between gap-2">
        <span className="text-truncate">
          {label}
          {hint && <span className="text-iron-500"> · {hint}</span>}
        </span>
        <span className="font-size-xs text-iron-500 flex-shrink-0">
          <span className="fw-semibold text-iron-800">{count}</span> · {percent}%
        </span>
      </div>
      <div className="rounded-pill overflow-hidden bg-iron-100" style={{ height: 4 }}>
        <div className="h-100 rounded-pill primary-background" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export function SplitBar({ title, parts, total, emptyText, last = false }) {
  const filled = parts.filter((part) => part.count > 0);
  return (
    <div className={`d-flex flex-column gap-2 p-2 ${last ? "" : "border-bottom"}`}>
      <div className="d-flex flex-row align-items-center justify-content-between gap-2">
        <span className="fw-medium">{title}</span>
        {!total && <span className="font-size-xs text-iron-500">{emptyText}</span>}
      </div>
      <div className="d-flex flex-row rounded-pill overflow-hidden bg-iron-100" style={{ height: 6, gap: total ? 2 : 0 }}>
        {total > 0 &&
          filled.map((part) => (
            <div key={part.key} className={part.color} style={{ width: `${(part.count / total) * 100}%` }} title={`${part.label}: ${part.count}`} />
          ))}
      </div>
      <div className="d-flex flex-row flex-wrap gap-3 font-size-xs">
        {parts.map((part) => (
          <span key={part.key} className="d-inline-flex align-items-center gap-1 text-iron-500">
            <span className={`d-inline-block rounded-circle ${part.color}`} style={{ width: 6, height: 6 }} aria-hidden="true" />
            {part.label}
            <span className="fw-semibold text-iron-800">{part.count}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function DetailsSkeleton({ sections = [2, 3, 4, 2] }) {
  return (
    <div className="d-flex flex-column gap-3">
      <div className="border rounded-3 d-flex flex-column gap-2 p-2">
        <div className="d-flex flex-row align-items-center gap-2">
          <RectangleSkeleton width="3.25rem" height="3.25rem" />
          <div className="d-flex flex-column gap-2 flex-grow-1">
            <RectangleSkeleton width="40%" height="0.9rem" />
            <RectangleSkeleton width="25%" height="0.7rem" />
          </div>
        </div>
        <RectangleSkeleton width="100%" height="2.5rem" />
      </div>
      {sections.map((rows, section) => (
        <div key={section} className="d-flex flex-column gap-2">
          <RectangleSkeleton width="20%" height="0.7rem" />
          <div className="border rounded-3 d-flex flex-column gap-2 p-2">
            {[...Array(rows)].map((_, index) => (
              <RectangleSkeleton key={index} width="100%" height="0.9rem" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function CloseFooter({ onClose }) {
  return (
    <div className="drawer-footer font-size-sm">
      <div className="d-flex flex-row align-items-center justify-content-end w-100 p-2 border-top">
        <Button variant="ghost" onClick={() => onClose?.()}>
          <T>Close</T>
        </Button>
      </div>
    </div>
  );
}
