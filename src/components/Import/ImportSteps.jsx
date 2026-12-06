import { Check, ChevronRight } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";

/**
 * A quiet step indicator: one line of small numbered steps and a 2px progress
 * line, so the steps orient without taking the room the content needs. Done
 * steps can be clicked to go back. Used by the import dialog and by every
 * timetable constraint drawer (ConstraintWizard).
 *
 * When every label does not fit on the line (a narrow drawer, many steps),
 * only the current step keeps its label; the others show their number, with
 * their name on hover.
 *
 *   <ImportSteps steps={[{ step, label }]} stepIndex canJumpTo navigate ariaLabel />
 */
export default function ImportSteps({
  steps,
  stepIndex,
  canJumpTo = () => false,
  navigate = () => {},
  ariaLabel = "Import steps",
  className = "",
}) {
  const progress = steps.length > 1 ? (stepIndex / (steps.length - 1)) * 100 : 100;
  const navRef = useRef(null);
  const fullRef = useRef(null);
  const [compact, setCompact] = useState(false);

  // Measure an invisible copy with every label against the room available.
  useLayoutEffect(() => {
    const nav = navRef.current;
    const full = fullRef.current;
    if (!nav || !full) return undefined;
    const measure = () => {
      const styles = getComputedStyle(nav);
      const room = nav.clientWidth - parseFloat(styles.paddingLeft) - parseFloat(styles.paddingRight);
      setCompact(full.scrollWidth > room);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [steps]);

  return (
    <nav ref={navRef} aria-label={ariaLabel} className={`position-relative border-bottom px-3 flex-shrink-0 ${className}`}>
      <ol className="d-flex flex-row align-items-center gap-1 m-0 p-0 list-unstyled" style={{ height: "2.1rem" }}>
        {steps.map((step, index) => {
          const active = index === stepIndex;
          const done = index < stepIndex;
          const clickable = !active && canJumpTo(index);
          const showLabel = !compact || active;
          return (
            <li key={step.step} className="d-flex flex-row align-items-center gap-1 flex-shrink-0">
              <button
                type="button"
                onClick={() => clickable && navigate(index)}
                disabled={!clickable}
                aria-current={active ? "step" : undefined}
                aria-label={`Step ${index + 1}: ${step.label}`}
                className={`border-0 bg-transparent p-0 d-flex flex-row align-items-center gap-1 font-size-xs text-nowrap ${
                  active ? "text-primary-600" : done ? "text-iron-700" : "text-iron-400"
                }`}
                style={{ cursor: clickable ? "pointer" : "default", fontWeight: active ? 600 : 500 }}
                title={clickable ? `Back to ${step.label}` : showLabel ? undefined : step.label}
              >
                <StepDot index={index} active={active} done={done} />
                {showLabel && step.label}
              </button>
              {index < steps.length - 1 && <ChevronRight size={12} className="text-iron-300 mx-1 flex-shrink-0" aria-hidden="true" />}
            </li>
          );
        })}
        <li className="ms-auto ps-2 text-iron-400 font-size-xs text-nowrap flex-shrink-0" style={{ fontWeight: 500 }} aria-hidden="true">
          Step {stepIndex + 1} of {steps.length}
        </li>
      </ol>

      {/* Invisible copy with every label, to know whether they fit. */}
      <div
        ref={fullRef}
        aria-hidden="true"
        className="d-flex flex-row align-items-center gap-1 font-size-xs text-nowrap position-absolute"
        style={{ visibility: "hidden", pointerEvents: "none", left: 0, top: 0, width: "max-content", fontWeight: 600 }}
      >
        {steps.map((step, index) => (
          <span key={step.step} className="d-flex flex-row align-items-center gap-1">
            <StepDot index={index} />
            {step.label}
            {index < steps.length - 1 && <ChevronRight size={12} className="mx-1" />}
          </span>
        ))}
        <span className="ps-2">
          Step {stepIndex + 1} of {steps.length}
        </span>
      </div>

      <div className="position-absolute start-0 bottom-0 w-100" style={{ height: 2 }} aria-hidden="true">
        <div className="h-100 bg-primary-500" style={{ width: `${progress}%`, transition: "width 0.3s ease" }} />
      </div>
    </nav>
  );
}

function StepDot({ index, active = false, done = false }) {
  return (
    <span
      className={`d-grid rounded-circle flex-shrink-0 ${
        active ? "bg-primary-500 text-white" : done ? "bg-primary-50 text-primary-600" : "bg-iron-100 text-iron-500"
      }`}
      style={{ width: "1.1rem", height: "1.1rem", placeItems: "center", fontSize: "0.62rem", fontWeight: 600 }}
    >
      {done ? <Check size={10} strokeWidth={3} /> : index + 1}
    </span>
  );
}
