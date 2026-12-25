import { Badge, BADGE_CONTEXT, APP_STATUS } from "@/components/Renderer/badges";
import { motion } from "framer-motion";
import { ArrowRight, Dot, MapPin, TriangleAlert } from "lucide-react";
import { formatTime } from "../../../../utils/semesterTimetable/timeUtils";
import { durationLabel, hallSummary } from "./slotLabels";
import Button from "../../../../components/Buttons/Button";
import T, { tr } from "../../../../i18n/T";
/**
 * One free teaching period. Click the card to select it; a selected period
 * needs a hall (chosen in the hall picker) before it can be reviewed.
 */
function SlotCard({ course, teacher, day, time, pick, blocked, disabled, studentCount, onToggle, onSelectHall }) {
  const selected = Boolean(pick);
  const hall = pick?.hall ?? null;
  const inactive = disabled || (Boolean(blocked) && !selected);
  const state = hall ? "assigned" : selected ? "selected" : inactive ? "blocked" : "available";

  const toggle = () => {
    if (!inactive) onToggle();
  };

  // Theme-aware: the soft line (--line) in dark mode, and rings mixed from the accent at low strength so they
  // stay subtle on a dark surface instead of glowing like the light -50 tints did.
  const borderColor = {
    assigned: "color-mix(in srgb, var(--fern-500) 60%, transparent)",
    selected: "color-mix(in srgb, var(--primary-color-500) 70%, transparent)",
    blocked: "var(--line, var(--iron-200))",
    available: "var(--line, var(--iron-200))",
  }[state];
  const ring = {
    assigned: "0 0 0 3px color-mix(in srgb, var(--fern-500) 12%, transparent)",
    selected: "0 0 0 3px color-mix(in srgb, var(--primary-color-500) 14%, transparent)",
  }[state];

  return (
    <motion.div
      layout="position"
      role="checkbox"
      aria-checked={selected}
      aria-disabled={inactive}
      tabIndex={inactive ? -1 : 0}
      title={blocked && !selected ? blocked : selected ? tr("Click to unselect this period") : undefined}
      onClick={toggle}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggle();
        }
      }}
      className={`bg-white p-2 d-flex flex-column gap-2 font-size-sm transition-all duration-200 text-iron-700 ${
        inactive ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
      } ${state === "available" ? "hover-bg-iron-50" : ""}`}
      style={{
        borderRadius:"0.75rem",
        border: `1px solid ${borderColor}`,
        boxShadow: ring ?? "none",
      }}
    >
      <div className="d-flex flex-row align-items-start justify-content-between gap-2">
        <span className="fw-semibold font-size-md tabular-nums">
          {formatTime(time.start_time)} – {formatTime(time.end_time)}
        </span>
        <Badge status={state} context={BADGE_CONTEXT.SLOT_PICK} />
      </div>

      <span className="font-size-xs text-iron-500">
        {durationLabel(day.duration_minutes)}
        {day.period_duration?.name ? ` · ${day.period_duration.name} period` : ""}
      </span>

      <div className="d-flex flex-column">
        <span className="fw-medium font-size-sm">{course.course?.title}</span>
        <div className="d-flex flex-row align-items-center gap-2 text-iron-500">
          <span>{course.course?.code}</span>
          <Dot size={12}/>
          <span>{course.course?.credit} Credit</span>
        </div>
      </div>

      {state === "blocked" && blocked && (
        <span className="font-size-xs text-iron-600">{blocked}</span>
      )}

      {selected && (
        <div
          className="d-flex flex-column gap-2 border-top pt-2 mt-1"
          onClick={(event) => event.stopPropagation()}
        >
          {hall ? (
            <div className="d-flex flex-column gap-2 rounded-3 bg-iron-50 p-2">
              <div className="d-flex flex-row align-items-center justify-content-between gap-2">
                <span className="d-inline-flex align-items-center gap-2 fw-semibold text-truncate">
                  <MapPin size={15} className="text-fern-600 flex-shrink-0" /> {hall.name}
                </span>
                <Badge status={APP_STATUS.ASSIGNED} />
              </div>
              <span className={`font-size-xs ${hall.fits === false ? "text-old-lace-700" : "text-iron-600"}`}>
                {hall.fits === false && <TriangleAlert size={12} className="me-1" />}
                {hallSummary(hall, studentCount)}
              </span>
              <Button variant="secondary" shape="pill" size="sm" block disabled={disabled} onClick={onSelectHall}>
                <T>Change hall</T>
              </Button>
            </div>
          ) : (
            <div className="d-flex flex-column gap-2 rounded-3 bg-primary-50 p-2 border-primary-500 border-1">
              <span className="d-inline-flex align-items-center gap-2 fw-semibold">
                <MapPin size={15} className="color-primary flex-shrink-0" /> <T>Hall assignment required</T>
              </span>
              <span className="font-size-xs text-iron-600">
                <T>Choose a hall for this teaching period before continuing.</T>
              </span>
              <Button shape="pill" block disabled={disabled} onClick={onSelectHall}>
                <T>Select a hall</T> <ArrowRight size={14} />
              </Button>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}

export default SlotCard;
