import { Dot, Scale } from "lucide-react";
import { EXAM_TYPE_LABEL, RESIT_LABEL, RESULT, RESULT_LABEL } from "@/constants";
import { CloseButton } from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";

// The thin divider and footer line used by every grade scale step.
export const LINE = "var(--bs-border-color)";

/** Drawer header: a title and the close button. */
export function StepHeader({ title, onClose, closeDisabled = false }) {
  return (
    <div className="d-flex flex-row align-items-center justify-content-between border-bottom p-2 font-size-sm">
      <span className="fw-medium">{title}</span>
      <CloseButton aria-label={tr("Close drawer")} onClick={onClose} disabled={closeDisabled} />
    </div>
  );
}

/** Drawer footer: one line, then the actions. */
export function StepFooter({ children, banner }) {
  return (
    <div className="drawer-footer font-size-sm">
      {banner}
      <div className="d-flex flex-column w-100" style={{ borderTop: `1px solid ${LINE}` }}>
        <div className="d-flex flex-row align-items-center justify-content-between gap-2 p-2">
          {children}
        </div>
      </div>
    </div>
  );
}

const examTypeLabel = (type) =>
  type ? tr(EXAM_TYPE_LABEL?.[type] ?? type) : "";

/** The category the scale belongs to: title · exam type · max score. */
export function CategorySummary({ category, maxScore, label = "Category" }) {
  const score = maxScore ?? category?.max_score;
  return (
    <div className="d-flex flex-row align-items-center gap-2 min-w-0">
      <div
        className="d-grid flex-shrink-0 rounded-3 bg-primary-50 color-primary"
        style={{ height: "2.25rem", width: "2.25rem", placeItems: "center" }}
      >
        <Scale size={16} />
      </div>
      <div className="d-flex flex-column min-w-0">
        <small className="text-muted"><T>{label}</T></small>
        <div className="d-flex flex-row align-items-center flex-wrap fw-semibold">
          <span className="text-truncate">{category?.grade_title ?? category?.title ?? "—"}</span>
          {category?.exam_type && (
            <>
              <Dot size={14} className="text-iron-400" />
              <span>{examTypeLabel(category.exam_type)}</span>
            </>
          )}
          {score !== undefined && score !== null && score !== "" && (
            <>
              <Dot size={14} className="text-iron-400" />
              <span>{tr("Out of {{n}}", { n: score })}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/** Letter grade tile. `muted` for a grade that is not set up. */
export function GradeTile({ letter, muted = false }) {
  return (
    <div
      className={`d-grid flex-shrink-0 rounded-3 fw-semibold ${
        muted ? "bg-iron-100 text-iron-500" : "bg-primary-50 color-primary"
      }`}
      style={{
        height: "2.25rem",
        width: "2.25rem",
        placeItems: "center",
        border: muted ? `1px dashed ${LINE}` : undefined,
      }}
    >
      {letter || "?"}
    </div>
  );
}

const PILL_TONE = {
  success: "bg-fern-50 text-fern-700",
  warning: "bg-old-lace-50 text-old-lace-700",
  danger: "bg-red-50 text-red-700",
  muted: "bg-iron-100 text-iron-500",
};

export function StatusPill({ tone = "muted", icon: Icon, children }) {
  return (
    <span
      className={`rounded-pill d-inline-flex align-items-center gap-1 px-2 flex-shrink-0 ${PILL_TONE[tone]}`}
      style={{ fontSize: "0.75rem", height: "1.4rem" }}
    >
      {Icon && <Icon size={12} />}
      <span>{children}</span>
    </span>
  );
}

/** A saved grade, read-only: tile, range and points, performance, result. */
export function GradePreview({ grade }) {
  const config = grade?.configuration ?? {};
  const failed = String(config.result ?? "").toLowerCase() === RESULT.FAILED;
  const resit = String(config.resit_result ?? "").toLowerCase();
  return (
    <div
      className="d-flex flex-row align-items-center gap-2 p-2 border rounded-3"
      style={{ backgroundColor: "var(--surface-card, var(--bs-card-bg))" }}
    >
      <GradeTile letter={grade?.letter_grade} />
      <div className="d-flex flex-column flex-grow-1 min-w-0">
        <span className="fw-semibold">
          {config.minimum_score} – {config.maximum_score}
          <span className="fw-normal text-muted ms-2">
            {tr("{{n}} grade points", { n: config.grade_points })}
          </span>
        </span>
        <small className="text-muted text-truncate">
          {[config.performance, RESIT_LABEL[resit] ? tr(RESIT_LABEL[resit]) : null].filter(Boolean).join(" · ")}
        </small>
      </div>
      <small className={`flex-shrink-0 fw-medium ${failed ? "text-red-700" : "text-fern-700"}`}>
        {tr(RESULT_LABEL[failed ? RESULT.FAILED : RESULT.PASSED])}
      </small>
    </div>
  );
}
