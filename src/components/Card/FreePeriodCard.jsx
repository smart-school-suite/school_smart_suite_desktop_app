import { Icon } from "@iconify/react";
import { Coffee } from "lucide-react";
import T, { tr } from "../../i18n/T";

/**
 * A period left free on the generated timetable (a requested free period,
 * or one freed to keep a day under its class limit). Same size as a lesson
 * card, but dashed and empty, so the gap reads at a glance.
 */
function FreePeriodCard({ slot }) {
  return (
    <div
      className="card period-card--free font-size-sm p-2 d-flex flex-column gap-3"
      style={{
        width: "49%",
        borderRadius: "0.85rem",
        boxShadow: "none",
      }}
      aria-label={tr("Free period, {{start_time}} – {{end_time}}", { start_time: slot?.start_time, end_time: slot?.end_time })}
    >
      <div className="d-flex flex-column gap-1">
        <div className="d-flex flex-row align-items-center gap-2">
          <Coffee size={15} aria-hidden="true" />
          <span className="fw-semibold"><T>Free period</T></span>
        </div>
        <span className="text-iron-500"><T>No class</T></span>
      </div>
      {/* Keeps the card as tall as a lesson card, which has a teacher row here. */}
      <div aria-hidden="true" style={{ height: "1.75rem" }} />
      <div className="d-flex flex-row align-items-center gap-1 text-iron-500 mt-auto">
        <span style={{ lineHeight: 0 }}>
          <Icon icon="formkit:time" width="16" height="16" />
        </span>
        <span className="fw-semibold tabular-nums">
          {slot?.start_time} – {slot?.end_time}
        </span>
      </div>
    </div>
  );
}
export default FreePeriodCard;
