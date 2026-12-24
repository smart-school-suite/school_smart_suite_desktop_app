import { Icon } from "@iconify/react";
import { Users } from "lucide-react";
import { Badge } from "../components/Renderer/badges";
import { useTimetableKind } from "./TimetableKindContext";
import T, { tr } from "../i18n/T";

const SOURCE_LABELS = {
  get course_requested_slot() { return tr("Requested time"); },
  get requested_assignment() { return tr("Requested assignment"); },
};

export const sourceLabel = (slot) => SOURCE_LABELS[slot?.source] ?? null;

export const isJointSession = (slot) => slot?.slot_type === "joint";

/** Seats used and offered across the session's halls. */
export const seatTotals = (halls = []) =>
  halls.reduce(
    (sum, hall) => ({ used: sum.used + (Number(hall.candidate_count) || 0), capacity: sum.capacity + (Number(hall.capacity) || 0) }),
    { used: 0, capacity: 0 },
  );

/** Everyone invigilating the session, once each. */
export const sessionInvigilators = (halls = []) => {
  const seen = new Map();
  halls.forEach((hall) =>
    (hall.invigilators ?? []).forEach((person) => {
      const key = person.invigilator_id ?? person.name;
      if (!seen.has(key)) seen.set(key, person);
    }),
  );
  return [...seen.values()];
};

/**
 * One exam in the generated exam (or resit) timetable, in the semester
 * timetable's lecture card style. A joint exam (shared with other
 * specialties, fixed before generation) carries a badge. Long hall and
 * invigilator lists are cut to one line: the full lists are in the details.
 * `onOpen` makes the whole card a button that opens them.
 */
function ExamSessionCard({ slot, onOpen }) {
  const kind = useTimetableKind();
  const joint = isJointSession(slot);
  const halls = slot?.halls ?? [];
  const invigilators = sessionInvigilators(halls);
  const seats = seatTotals(halls);
  const source = sourceLabel(slot);
  const hallNames = halls.map((hall) => hall.hall_name ?? tr("Hall")).join(", ");
  const invigilatorNames = invigilators.map((person) => person.name ?? tr("Invigilator")).join(", ");

  return (
    <div
      {...(onOpen && {
        role: "button",
        tabIndex: 0,
        "aria-label": tr("{{course}}, {{start}} – {{end}}: details", { course: slot?.course_title ?? "", start: slot?.start_time, end: slot?.end_time }),
        onClick: onOpen,
        onKeyDown: (event) => {
          if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            onOpen();
          }
        },
      })}
      className={`card font-size-sm p-2 d-flex flex-column gap-3 shadow-sm border-none border ${onOpen ? "pointer-cursor hover-bg-iron-50" : ""}`}
      style={{ width: "49%", minWidth: 0, overflow: "hidden", borderRadius: "0.85rem" }}
    >
      <div className="d-flex flex-column gap-1">
        <div className="d-flex flex-row align-items-start justify-content-between gap-2">
          {/* Long titles wrap to two lines at most; the full title is on hover. */}
          <span
            className="fw-semibold text-break"
            title={slot?.course_title}
            style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", minWidth: 0 }}
          >
            {slot?.course_title ?? tr("Course")}
          </span>
          <div className="d-flex flex-row align-items-center gap-1 flex-shrink-0">
            {joint && (
              <Badge
                variant="primary"
                showIcon={false}
                className="text-nowrap"
                title={tr("Shared with other specialties. Its time is set on the {{pageName}} page.", { pageName: kind.joint.pageName })}
              >
                <span className="d-inline-flex align-items-center gap-1">
                  <Users size={11} /> {tr("Joint {{noun}}", { noun: kind.noun })}
                </span>
              </Badge>
            )}
            {source && <span className="rounded-pill px-2 font-size-xs text-nowrap bg-iron-100 text-iron-600">{source}</span>}
          </div>
        </div>
        <div className="d-flex flex-row align-items-center gap-1 text-iron-500" style={{ minWidth: 0 }}>
          {slot?.course_code && <span className="flex-shrink-0">{slot.course_code}</span>}
          {slot?.course_code && (
            <span className="flex-shrink-0" style={{ lineHeight: 0 }}>
              <Icon icon="bi:dot" width="16" height="16" />
            </span>
          )}
          <span className="d-inline-flex align-items-center gap-1 text-nowrap">
            <Icon icon="lucide:users" width="14" height="14" /> {tr("{{count}} candidates", { count: slot?.candidate_count ?? 0 })}
          </span>
        </div>
      </div>

      {/* Halls on one line, cut with an ellipsis; the full list is on hover and in the details. */}
      <div className="d-flex flex-row align-items-center gap-2 text-iron-500" style={{ minWidth: 0 }}>
        <span className="flex-shrink-0" style={{ lineHeight: 0 }}>
          <Icon icon="streamline-flex:city-hall" width="16" height="16" />
        </span>
        <span className="text-truncate flex-grow-1" title={hallNames || undefined}>
          {hallNames || <T>No hall</T>}
        </span>
        {halls.length > 0 && (
          <span className="font-size-xs text-nowrap tabular-nums flex-shrink-0">
            {tr("{{used}}/{{capacity}} seats", { used: seats.used, capacity: seats.capacity })}
          </span>
        )}
      </div>

      <div className="d-flex flex-row align-items-center gap-1" style={{ minWidth: 0 }} title={tr("Invigilators never invigilate a course they teach.")}>
        <img src="./images/user.png" alt="" className="flex-shrink-0" style={{ width: "1.75rem", height: "1.75rem" }} />
        <span className="text-truncate">
          {invigilators.length ? invigilatorNames : tr("No invigilator")}
        </span>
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
        {slot?.duration_minutes != null && (
          <span className="font-size-xs text-iron-500">{tr("{{count}} min", { count: slot.duration_minutes })}</span>
        )}
      </div>
    </div>
  );
}

export default ExamSessionCard;
