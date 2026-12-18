import { Minus, Plus } from "lucide-react";
import Button from "../../../../../components/Buttons/Button";
/**
 * A whole number (classes by default, or the given `unit`) with − and +
 * buttons. `compact` drops the visible label and unit (the label stays for
 * screen readers), for inline rows.
 */
function ClassCountInput({ label, value, onChange, min = 0, max = 20, size = "md", compact = false, unit = "classes" }) {
  const current = Number.isInteger(value) ? value : null;
  const set = (next) => onChange(Math.min(max, Math.max(min, next)));

  return (
    <div className="d-flex flex-column gap-1">
      {!compact && (
        <span className="cw-muted font-size-xs" style={{ fontWeight: 500 }}>
          {label}
        </span>
      )}
      <div className="d-flex flex-row align-items-center gap-1">
        <Button
          variant="secondary"
          size="sm"
          icon={Minus}
          aria-label={`Fewer: ${label}`}
          title={`Fewer: ${label}`}
          disabled={current !== null && current <= min}
          onClick={() => set((current ?? min + 1) - 1)}
        />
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
        <Button
          variant="secondary"
          size="sm"
          icon={Plus}
          aria-label={`More: ${label}`}
          title={`More: ${label}`}
          disabled={current !== null && current >= max}
          onClick={() => set((current ?? min - 1) + 1)}
        />
        {!compact && <span className="cw-muted font-size-sm ms-1">{unit}</span>}
      </div>
    </div>
  );
}

export default ClassCountInput;
