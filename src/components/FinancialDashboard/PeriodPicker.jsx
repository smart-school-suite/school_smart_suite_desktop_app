import { CalendarRange } from "lucide-react";
import { useState } from "react";
import Popover from "../Popover/Popover";
import { PERIOD_TYPES } from "../../utils/financial/periods";

const SHORT_LABELS = { month: "Month", semester: "Semester", academicYear: "Academic year", financialYear: "Financial year" };

/**
 * Dashboard-wide period switch: This month · This semester · This academic
 * year · This financial year, and a Custom range popover (from / to month).
 *
 *   <PeriodPicker value={{ type: "semester" }} onChange={setPeriod} months={[{ index, label }]} />
 */
export default function PeriodPicker({ value, onChange, months }) {
  const presets = PERIOD_TYPES.filter((p) => p.type !== "custom");
  const isCustom = value.type === "custom";
  const optionClass = (active) => `sss-fin-period__option ${active ? "sss-fin-period__option--active" : ""}`;

  return (
    <div className="sss-fin-period" role="group" aria-label="Reporting period">
      {presets.map((p) => (
        <button key={p.type} type="button" title={p.label} className={optionClass(value.type === p.type)} aria-pressed={value.type === p.type} onClick={() => onChange({ type: p.type })}>
          {SHORT_LABELS[p.type]}
        </button>
      ))}
      <Popover
        placement="bottom-end"
        ariaLabel="Choose a custom range of months"
        triggerClassName={`${optionClass(isCustom)} d-inline-flex align-items-center gap-1`}
        trigger={
          <>
            <CalendarRange size={13} aria-hidden="true" />
            {isCustom ? `${months.find((m) => m.index === value.from)?.label ?? ""} – ${months.find((m) => m.index === value.to)?.label ?? ""}` : "Custom"}
          </>
        }
      >
        {({ close }) => (
          <CustomRange
            months={months}
            initial={isCustom ? value : { from: months[Math.max(0, months.length - 3)].index, to: months[months.length - 1].index }}
            onApply={(range) => {
              onChange({ type: "custom", ...range });
              close();
            }}
          />
        )}
      </Popover>
    </div>
  );
}

function CustomRange({ months, initial, onApply }) {
  const [from, setFrom] = useState(initial.from);
  const [to, setTo] = useState(initial.to);
  const invalid = from > to;
  return (
    <form
      className="sss-fin-range"
      onSubmit={(e) => {
        e.preventDefault();
        if (!invalid) onApply({ from, to });
      }}
    >
      <span className="fw-semibold font-size-sm">Custom range</span>
      <div className="d-flex gap-2">
        <label className="d-flex flex-column gap-1 flex-grow-1">
          <span className="font-size-xs text-iron-500">From</span>
          <select className="form-select form-select-sm" value={from} onChange={(e) => setFrom(Number(e.target.value))}>
            {months.map((m) => (
              <option key={m.index} value={m.index}>
                {m.label}
              </option>
            ))}
          </select>
        </label>
        <label className="d-flex flex-column gap-1 flex-grow-1">
          <span className="font-size-xs text-iron-500">To</span>
          <select className="form-select form-select-sm" value={to} onChange={(e) => setTo(Number(e.target.value))}>
            {months.map((m) => (
              <option key={m.index} value={m.index}>
                {m.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {invalid ? (
        <span className="font-size-xs text-danger" role="alert">
          The start month must come before the end month.
        </span>
      ) : (
        <span className="font-size-xs text-iron-500">Compared with the same number of months just before.</span>
      )}
      <button type="submit" className="sss-fin-range__apply" disabled={invalid}>
        Apply range
      </button>
    </form>
  );
}
