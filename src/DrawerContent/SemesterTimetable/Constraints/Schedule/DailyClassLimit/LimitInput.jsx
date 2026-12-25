import { Minus, Plus } from "lucide-react";
import { useEffect, useRef } from "react";
import Button from "../../../../../components/Buttons/Button";
import { useNumberDraft } from "./useNumberDraft";
import T, { tr } from "../../../../../i18n/T";

const HOLD_DELAY = 400;
const HOLD_EVERY = 80;

/**
 * The main value of a limit constraint, large and centred: the number with
 * its unit under it, − and + on either side, a small label and an optional
 * scope tag on top. Click the number to type it (checked when you finish),
 * use the keyboard shortcuts anywhere in the card (see useNumberDraft), or press and hold
 * − / + to count quickly. `children` (a preview of the value) sit under the
 * number. For values repeated in rows, use ClassCountInput.
 *
 *   <LimitInput label={tr("Daily limit")} scope="For all teachers" unit="hours a day" value min max onChange />
 */
function LimitInput({ label, scope, unit, hint, value, onChange, min = 0, max = 20, children }) {
  const current = Number.isInteger(value) ? value : null;
  const latest = useRef(current);
  latest.current = current;
  const timer = useRef(null);
  const holding = useRef(0);
  const inputRef = useRef(null);
  // Whether focus is in the card, so it can be kept there (see below).
  const focusedWithin = useRef(false);
  const field = useNumberDraft({ value, min, max, onChange });

  const clamp = (next) => Math.min(max, Math.max(min, next));
  const step = (direction) => {
    field.reset();
    const from = latest.current ?? (direction > 0 ? min - 1 : min + 1);
    const next = clamp(from + direction);
    if (next !== latest.current) onChange(next);
    latest.current = next;
  };

  const stop = () => {
    clearTimeout(timer.current);
    clearInterval(timer.current);
    timer.current = null;
    holding.current = 0;
  };
  // Pointer: one step now, then keep counting while held.
  const hold = (direction) => (event) => {
    if (event.button !== 0) return;
    step(direction);
    stop();
    holding.current = direction;
    timer.current = setTimeout(() => {
      timer.current = setInterval(() => step(direction), HOLD_EVERY);
    }, HOLD_DELAY);
  };
  // Keyboard (Enter / Space) fires click without a pointer: one step.
  const press = (direction) => (event) => {
    if (event.detail === 0) step(direction);
  };
  const atMin = current !== null && current <= min;
  const atMax = current !== null && current >= max;
  // Reaching its bound disables the held button, which then never sees the pointer go up.
  useEffect(() => {
    if ((holding.current < 0 && atMin) || (holding.current > 0 && atMax)) stop();
  }, [atMin, atMax]);
  useEffect(() => stop, []);
  // A button disabled at its bound drops focus to the page, and the shortcuts
  // with it. Keep focus in the card: hand it to the number.
  useEffect(() => {
    // At this point the browser may not have moved focus off the disabled button yet.
    const lost = document.activeElement === document.body || document.activeElement?.disabled;
    if ((atMin || atMax) && focusedWithin.current && lost) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [atMin, atMax]);

  const stepper = (direction) => ({
    variant: "secondary",
    size: "lg",
    icon: direction > 0 ? Plus : Minus,
    "aria-label": `${direction > 0 ? tr("Increase") : tr("Decrease")} ${label.toLowerCase()}`,
    title: direction > 0 ? tr("Increase (↑ or +, up to {{max}})", { max }) : tr("Decrease (↓ or −, down to {{min}})", { min }),
    disabled: direction > 0 ? atMax : atMin,
    onPointerDown: hold(direction),
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    onClick: press(direction),
  });

  return (
    <div
      className="cw-limit"
      role="group"
      aria-label={label}
      onKeyDown={field.onShortcutKeyDown}
      onFocus={() => {
        focusedWithin.current = true;
      }}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) focusedWithin.current = false;
      }}
    >
      <div className="cw-limit__head">
        <span className="cw-limit__label">{label}</span>
        {scope && <span className="cw-limit__scope">{scope}</span>}
      </div>
      <div className="cw-limit__body">
        <Button {...stepper(-1)} />
        <label className="cw-limit__value">
          <input
            {...field.inputProps}
            ref={inputRef}
            className="cw-limit__input"
            placeholder="—"
            title={tr("Click to type a number, or use ↑ ↓")}
            aria-label={`${label}, ${unit}, ${min} to ${max}`}
          />
          <span className="cw-limit__unit">{unit}</span>
        </label>
        <Button {...stepper(1)} />
      </div>
      {children}
      {field.error ? (
        <span className="cw-limit__hint is-error" role="alert">
          {field.error}
        </span>
      ) : (
        hint !== null && (
          <span className="cw-limit__hint">
            {hint ?? (
              <>
                <T>Type a number or press</T> <kbd className="cw-kbd">↑</kbd> <kbd className="cw-kbd">↓</kbd> ·{" "}
                <kbd className="cw-kbd"><T>Shift</T></kbd> for 5
              </>
            )}
          </span>
        )
      )}
    </div>
  );
}

export default LimitInput;
