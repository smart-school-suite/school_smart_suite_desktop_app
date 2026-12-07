import { Minus, Plus } from "lucide-react";

/** A whole number of classes with − and + buttons. */
function ClassCountInput({ label, value, onChange, min = 0, max = 20, size = "md" }) {
  const current = Number.isInteger(value) ? value : null;
  const set = (next) => onChange(Math.min(max, Math.max(min, next)));

  return (
    <div className="d-flex flex-column gap-1">
      <span className="cw-muted font-size-xs" style={{ fontWeight: 500 }}>
        {label}
      </span>
      <div className="d-flex flex-row align-items-center gap-1">
        <StepButton label={`Fewer: ${label}`} disabled={current !== null && current <= min} onClick={() => set((current ?? min + 1) - 1)}>
          <Minus size={14} />
        </StepButton>
        <input
          type="number"
          inputMode="numeric"
          className={`form-control ${size === "sm" ? "form-control-sm font-size-sm" : ""} text-center`}
          style={{ width: size === "sm" ? "3.5rem" : "4.5rem", fontWeight: 600 }}
          min={min}
          max={max}
          value={current ?? ""}
          placeholder="—"
          aria-label={label}
          onChange={(event) => (event.target.value === "" ? onChange(null) : set(Math.round(Number(event.target.value)) || 0))}
        />
        <StepButton label={`More: ${label}`} disabled={current !== null && current >= max} onClick={() => set((current ?? min - 1) + 1)}>
          <Plus size={14} />
        </StepButton>
        <span className="cw-muted font-size-sm ms-1">classes</span>
      </div>
    </div>
  );
}

function StepButton({ label, onClick, disabled, children }) {
  return (
    <button
      type="button"
      className="cw-icon-btn cw-icon-btn--sm border"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      style={{ opacity: disabled ? 0.4 : 1 }}
    >
      {children}
    </button>
  );
}

export default ClassCountInput;
