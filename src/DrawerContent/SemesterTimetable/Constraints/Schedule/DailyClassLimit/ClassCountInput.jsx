import { Minus, Plus } from "lucide-react";
import Button from "../../../../../components/Buttons/Button";
import { useNumberDraft } from "./useNumberDraft";
import { tr } from "../../../../../i18n/T";
/**
 * A whole number (classes by default, or the given `unit`) with − and +
 * buttons. `compact` drops the visible label and unit (the label stays for
 * screen readers), for inline rows. The number can be typed (checked when
 * you finish, see useNumberDraft).
 */
function ClassCountInput({ label, value, onChange, min = 0, max = 20, size = "md", compact = false, unit = "classes" }) {
  const current = Number.isInteger(value) ? value : null;
  const field = useNumberDraft({ value, min, max, onChange });
  const set = (next) => {
    field.reset();
    onChange(Math.min(max, Math.max(min, next)));
  };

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
          aria-label={tr("Fewer: {{label}}", { label })}
          title={tr("Fewer: {{label}}", { label })}
          disabled={current !== null && current <= min}
          onClick={() => set((current ?? min + 1) - 1)}
        />
        <input
          {...field.inputProps}
          className={`form-control ${size === "sm" ? "form-control-sm font-size-sm" : ""} ${field.error ? "is-invalid" : ""} text-center`}
          style={{ width: size === "sm" ? "3.5rem" : "4.5rem", fontWeight: 600, backgroundImage: "none", paddingRight: undefined }}
          placeholder="—"
          aria-label={`${label}, ${min} to ${max}`}
          title={field.error ?? tr("Type a number from {{min}} to {{max}}", { min, max })}
        />
        <Button
          variant="secondary"
          size="sm"
          icon={Plus}
          aria-label={tr("More: {{label}}", { label })}
          title={tr("More: {{label}}", { label })}
          disabled={current !== null && current >= max}
          onClick={() => set((current ?? min - 1) + 1)}
        />
        {!compact && <span className="cw-muted font-size-sm ms-1">{unit}</span>}
      </div>
    </div>
  );
}

export default ClassCountInput;
