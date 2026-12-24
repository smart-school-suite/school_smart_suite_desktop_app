import { Icon } from "@iconify/react";
import { Users } from "lucide-react";
import { isJointSlot } from "../../utils/semesterTimetable/timetableSlots";
import T, { tr } from "../../i18n/T";

// One lesson in the generated semester timetable. Joint courses (shared with
// other specialties and fixed before generation) get a tinted card, a badge
// and the specialties they are shared with.
// Also used to preview joint course slots before they are saved:
// `action` sits in the top-right corner, `children` at the bottom.
// `onOpen` makes the whole card a button that opens its details.
function PeriodCard({ slot, action = null, children = null, style, onOpen }) {
  const joint = isJointSlot(slot);
  // Bootstrap's .border sets the colour with !important, so leave it off when
  // the caller draws its own border (e.g. a red conflict outline).
  const ownBorder = Boolean(style?.border);
  const sharedWith = slot?.joint_course?.shared_with ?? [];
  const sharedLabels = sharedWith.map((specialty) => specialty.label);

  return (
    <div
      {...(onOpen && {
        role: "button",
        tabIndex: 0,
        "aria-label": tr("{{course}}, {{start}} – {{end}}: details", { course: slot?.course_name ?? "", start: slot?.start_time, end: slot?.end_time }),
        onClick: onOpen,
        onKeyDown: (event) => {
          if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            onOpen();
          }
        },
      })}
      className={`card font-size-sm p-2 d-flex flex-column gap-3 shadow-sm ${onOpen ? `pointer-cursor ${joint ? "" : "hover-bg-iron-50"}` : ""} ${joint ? "bg-primary-50" : ownBorder ? "" : "border-none border"}`}
      style={{
        width: "49%",
        minWidth: 0,
        overflow: "hidden",
        borderRadius: "0.85rem",
        ...(joint && {
          border: "1px solid var(--primary-color-200)",
          boxShadow: "inset 3px 0 0 var(--primary-color)",
        }),
        ...style,
      }}
    >
      <div className="d-flex flex-column gap-1">
        <div className="d-flex flex-row align-items-start justify-content-between gap-2">
          {/* Long titles wrap to two lines at most; the full title is on hover. */}
          <span
            className="fw-semibold text-break"
            title={slot?.course_name}
            style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", minWidth: 0 }}
          >
            {slot?.course_name}
          </span>
          <div className="d-flex flex-row align-items-center gap-1 flex-shrink-0">
            {joint && (
              <span
                className="d-inline-flex align-items-center gap-1 rounded-pill px-2 font-size-xs text-nowrap bg-white text-primary-700"
                style={{ border: "1px solid var(--primary-color-200)" }}
                title={tr("Shared with other specialties. Its time is set on the joint course timetable page.")}
              >
                <Users size={11} /> <T>Joint course</T>
              </span>
            )}
            {action}
          </div>
        </div>
        {/* Hall and location on one line: long names are cut with an ellipsis instead of wrapping into
            narrow columns. The full text is on hover. */}
        <div className="d-flex flex-row align-items-center gap-2 text-iron-500" style={{ minWidth: 0 }}>
          <span className="flex-shrink-0" style={{ lineHeight: 0 }}>
            <Icon icon="streamline-flex:city-hall" width="16" height="16" />
          </span>
          <span
            className="text-truncate"
            title={[slot?.hall_name, slot?.hall_location].filter(Boolean).join(" · ") || undefined}
          >
            {slot?.hall_name ?? "—"}
            {slot?.hall_location && <span className="text-iron-400"> · {slot.hall_location}</span>}
          </span>
        </div>
        {joint && (
          <span
            className="font-size-xs text-primary-700 text-truncate"
            title={sharedLabels.join("\n") || undefined}
          >
            {sharedLabels.length
              ? tr("Shared with {{labels}}", { labels: sharedLabels.join(", ") })
              : tr("Shared with other specialties")}
          </span>
        )}
      </div>
      <div className="d-flex flex-row align-items-center gap-1" style={{ minWidth: 0 }}>
        <img
          src="./images/user.png"
          alt=""
          className="flex-shrink-0"
          style={{
            width: "1.75rem",
            height: "1.75rem",
          }}
        />
        <span className="text-truncate" title={slot?.teacher_name}>{slot?.teacher_name}</span>
      </div>
      {/* Pinned to the bottom, so times line up across a row of cards with titles of different lengths. */}
      <div className="d-flex flex-row align-items-center justify-content-between gap-1 mt-auto">
        <div className="d-flex flex-row align-items-center gap-1">
          <span style={{ lineHeight: 0 }}>
            <Icon icon="formkit:time" width="16" height="16" />
          </span>
          <span className="fw-semibold tabular-nums">
            {slot?.start_time} – {slot?.end_time}
          </span>
        </div>
        {joint && slot?.period_count > 1 && (
          <span className="font-size-xs text-iron-500">
            {slot.period_count} periods
          </span>
        )}
      </div>
      {children}
    </div>
  );
}
export default PeriodCard;
