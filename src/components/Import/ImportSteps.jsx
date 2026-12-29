import { Check, ChevronRight } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { tr } from "../../i18n/T";

/**
 * A quiet step indicator: one line of small numbered steps and a 2px progress
 * line, so the steps orient without taking the room the content needs. Done
 * steps can be clicked to go back. Used by the import dialog and by every
 * timetable constraint drawer (ConstraintWizard).
 *
 * When every label does not fit on the line (a narrow drawer, many steps, a
 * large UI scale), room is made a little at a time: first the "Step x of y"
 * counter goes, then the labels of the steps furthest from the current one,
 * until the line fits. The current step always keeps its label; a step
 * without one shows its number, with its name on hover.
 *
 * `isIncomplete(index)` (optional) marks a step before the current one that
 * still needs work, with an amber "!" in place of the check.
 * `padding` sets the side padding (px-3 in dialogs, px-2 in drawers).
 *
 *   <ImportSteps steps={[{ step, label }]} stepIndex canJumpTo navigate ariaLabel />
 */
export default function ImportSteps({
  steps,
  stepIndex,
  canJumpTo = () => false,
  navigate = () => {},
  ariaLabel = tr("Import steps"),
  isIncomplete,
  padding = "px-3",
  className = "",
}) {
  const progress = steps.length > 1 ? (stepIndex / (steps.length - 1)) * 100 : 100;
  const navRef = useRef(null);
  const fullRef = useRef(null);
  const [fit, setFit] = useState({ counter: true, hidden: [] });

  // Measure an invisible copy with every label against the room available.
  useLayoutEffect(() => {
    const nav = navRef.current;
    const full = fullRef.current;
    if (!nav || !full) return undefined;
    const measure = () => {
      const styles = getComputedStyle(nav);
      const room = nav.clientWidth - parseFloat(styles.paddingLeft) - parseFloat(styles.paddingRight);
      const next = planFit({
        room,
        total: full.scrollWidth,
        counter: full.querySelector("[data-counter]")?.offsetWidth ?? 0,
        // A label and the gap before it.
        labels: [...full.querySelectorAll("[data-label]")].map((label) => label.offsetWidth + 4),
        stepIndex,
      });
      setFit((current) => (sameFit(current, next) ? current : next));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [steps, stepIndex]);

  return (
    <nav ref={navRef} aria-label={ariaLabel} className={`position-relative overflow-hidden border-bottom ${padding} flex-shrink-0 ${className}`}>
      <ol className="d-flex flex-row align-items-center gap-1 m-0 p-0 list-unstyled" style={{ height: "2.1rem" }}>
        {steps.map((step, index) => (
          <StepItem
            key={step.step}
            step={step}
            index={index}
            stepIndex={stepIndex}
            last={index === steps.length - 1}
            needsWork={index < stepIndex && Boolean(isIncomplete?.(index))}
            clickable={index !== stepIndex && canJumpTo(index)}
            showLabel={index === stepIndex || !fit.hidden.includes(index)}
            onClick={() => navigate(index)}
          />
        ))}
        {fit.counter && <Counter stepIndex={stepIndex} total={steps.length} />}
      </ol>

      {/* Invisible copy of the same line with every label, to know what fits.
          The nav clips it: left to stick out, it widened the drawer overlay,
          which then scrolled sideways and pulled the drawer off the edge. */}
      <ol
        ref={fullRef}
        aria-hidden="true"
        className="d-flex flex-row align-items-center gap-1 m-0 p-0 list-unstyled position-absolute"
        style={{ visibility: "hidden", pointerEvents: "none", left: 0, top: 0, width: "max-content" }}
      >
        {steps.map((step, index) => (
          <StepItem
            key={step.step}
            step={step}
            index={index}
            stepIndex={stepIndex}
            last={index === steps.length - 1}
            showLabel
            measure
          />
        ))}
        <Counter stepIndex={stepIndex} total={steps.length} measure />
      </ol>

      <div className="position-absolute start-0 bottom-0 w-100" style={{ height: 2 }} aria-hidden="true">
        <div className="h-100 bg-primary-500" style={{ width: `${progress}%`, transition: "width 0.3s ease" }} />
      </div>
    </nav>
  );
}

/**
 * What to drop so the line fits `room`: the counter first, then labels of the
 * steps furthest from the current one (later steps before earlier ones at the
 * same distance). The current step keeps its label.
 */
export function planFit({ room, total, counter, labels, stepIndex }) {
  let width = total;
  if (width <= room) return { counter: true, hidden: [] };

  width -= counter;
  const order = labels
    .map((_, index) => index)
    .filter((index) => index !== stepIndex)
    .sort((a, b) => Math.abs(b - stepIndex) - Math.abs(a - stepIndex) || b - a);

  const hidden = [];
  for (const index of order) {
    if (width <= room) break;
    hidden.push(index);
    width -= labels[index];
  }
  return { counter: false, hidden };
}

// Where we are stands out; what is done is quieter; what is to come is
// lightest. Styled on the label itself so a surrounding `button { color:
// inherit }` rule (the constraint drawers have one) cannot flatten it.
const LABEL_STYLE = {
  active: { color: "var(--text-primary, var(--iron-900))", fontWeight: 600 },
  done: { color: "var(--text-secondary, var(--iron-600))", fontWeight: 500 },
  upcoming: { color: "var(--text-muted, var(--iron-400))", fontWeight: 400 },
};

function StepItem({ step, index, stepIndex, last, needsWork = false, clickable = false, showLabel, onClick, measure = false }) {
  const active = index === stepIndex;
  const done = index < stepIndex;
  const state = active ? "active" : done ? "done" : "upcoming";
  return (
    <li className="d-flex flex-row align-items-center gap-1 flex-shrink-0">
      <button
        type="button"
        tabIndex={measure ? -1 : undefined}
        onClick={() => clickable && onClick?.()}
        disabled={!clickable}
        aria-current={active && !measure ? "step" : undefined}
        aria-label={
          needsWork
            ? tr("Step {{number}}: {{label}} (details missing)", { number: index + 1, label: step.label })
            : tr("Step {{number}}: {{label}}", { number: index + 1, label: step.label })
        }
        className="border-0 bg-transparent p-0 d-flex flex-row align-items-center gap-1 text-nowrap"
        style={{ cursor: clickable ? "pointer" : "default", fontSize: "0.75rem", lineHeight: 1.2 }}
        title={clickable ? tr("Back to {{label}}", { label: step.label }) : showLabel ? undefined : step.label}
      >
        <StepDot index={index} active={active} done={done} needsWork={needsWork && !measure} />
        {showLabel && (
          <span data-label="" style={LABEL_STYLE[state]}>
            {step.label}
          </span>
        )}
      </button>
      {!last && <ChevronRight size={12} className="mx-1 flex-shrink-0" style={{ color: "var(--text-muted, var(--iron-300))" }} aria-hidden="true" />}
    </li>
  );
}

function Counter({ stepIndex, total, measure = false }) {
  return (
    <li
      data-counter={measure ? "" : undefined}
      className="ms-auto ps-2 text-nowrap flex-shrink-0"
      style={{ fontSize: "0.75rem", fontWeight: 400, color: "var(--text-muted, var(--iron-400))" }}
      aria-hidden="true"
    >
      {tr("Step {{number}} of {{total}}", { number: stepIndex + 1, total })}
    </li>
  );
}

const sameFit = (a, b) =>
  a.counter === b.counter && a.hidden.length === b.hidden.length && a.hidden.every((index, i) => index === b.hidden[i]);

function StepDot({ index, active = false, done = false, needsWork = false }) {
  return (
    <span
      className={`d-grid rounded-circle flex-shrink-0 ${
        active
          ? "bg-primary-500 text-white"
          : needsWork
            ? "bg-warning-subtle text-warning-emphasis"
            : done
              ? "bg-primary-50 text-primary-600"
              : "bg-iron-100 text-iron-400"
      }`}
      style={{ width: "1.1rem", height: "1.1rem", placeItems: "center", fontSize: "0.62rem", fontWeight: 600 }}
    >
      {needsWork ? "!" : done ? <Check size={10} strokeWidth={3} /> : index + 1}
    </span>
  );
}
