import { Badge, APP_STATUS } from "@/components/Renderer/badges";
import { CircleCheck, Dot, MapPin, Users } from "lucide-react";
import ChipRow from "./ChipRow";
import T, { tr } from "../../i18n/T";

/**
 * Fixed-size hall summary: name, status, capacity, location and hall types,
 * in the same frame as teacher and course cards.
 *
 *   <HallCard hall={hall} />                                // read only
 *   <HallCard hall={hall} selected onSelect={fn} />         // selectable
 *   <HallCard hall={hall} onSelect={fn} disabled note="…"/> // can't be picked
 */
export default function HallCard({ hall, selected = false, onSelect, disabled = false, note, children }) {
  const selectable = typeof onSelect === "function";
  const types = (hall?.types ?? []).map((type) => type?.name).filter(Boolean);
  const handleKeyDown = (event) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(hall);
    }
  };

  return (
    <div
      className={`teacher-card hall-card ${selectable && !disabled ? "teacher-card--selectable" : ""} ${
        selected ? "teacher-card--selected" : ""
      } ${disabled ? "course-card--disabled" : ""}`}
      {...(selectable && {
        role: "button",
        tabIndex: disabled ? -1 : 0,
        "aria-pressed": selected,
        "aria-disabled": disabled || undefined,
        onClick: disabled ? undefined : () => onSelect(hall),
        onKeyDown: disabled ? undefined : handleKeyDown,
      })}
    >
      <div className="d-flex flex-column gap-1">
        <div className="d-flex flex-row align-items-start justify-content-between gap-2">
          <span className="fw-semibold line-clamp-2" title={hall?.name}>
            {hall?.name ?? tr("Unnamed hall")}
          </span>
          {selectable && selected ? (
            <CircleCheck size={18} className="text-primary-500 flex-shrink-0" />
          ) : (
            <Badge status={hall?.status === "available" ? APP_STATUS.AVAILABLE : APP_STATUS.UNAVAILABLE} />
          )}
        </div>
        <div className="d-flex flex-row align-items-center font-size-xs text-iron-500">
          <Users size={12} className="me-1" />
          <span>{hall?.capacity ?? "-"} seats</span>
          <Dot size={14} />
          <MapPin size={12} className="me-1" />
          <span className="text-truncate">{hall?.location || tr("No location")}</span>
        </div>
      </div>

      <div className="teacher-card__divider" />

      <div className="d-flex flex-column gap-1">
        <span className="teacher-card__label"><T>Hall types</T></span>
        {types.length > 0 ? (
          <ChipRow items={types} variant="neutral" label={tr("Hall types")} />
        ) : (
          <span className="font-size-xs text-iron-400"><T>No hall type</T></span>
        )}
      </div>

      {note && <span className="font-size-xs text-iron-500">{note}</span>}
      {children && <div className="teacher-card__footer">{children}</div>}
    </div>
  );
}
