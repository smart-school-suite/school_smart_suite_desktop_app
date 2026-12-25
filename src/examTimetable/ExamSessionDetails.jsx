import { CalendarClock, GraduationCap, MapPin, Users } from "lucide-react";
import Button from "../components/Buttons/Button";
import TeacherAvatar from "../components/Card/TeacherAvatar";
import { FlowNote } from "../components/CreationFlow/CreationFlow";
import { Fact, Section, show } from "../components/Details/DetailParts";
import { Badge } from "../components/Renderer/badges";
import T, { tr } from "../i18n/T";
import { formatExamDate } from "./constraints/fields";
import { isJointSession, seatTotals, sessionInvigilators, sourceLabel } from "./ExamSessionCard";
import { useTimetableKind } from "./TimetableKindContext";

const card = { backgroundColor: "var(--surface-card, #fff)" };

/** "2 h", "1 h 30 min", "45 min". */
const durationLabel = (total) => {
  const value = Number(total);
  if (!Number.isFinite(value) || value <= 0) return null;
  const hours = Math.floor(value / 60);
  const rest = value % 60;
  return [hours && `${hours} h`, rest && `${rest} min`].filter(Boolean).join(" ");
};

/**
 * One exam (or resit) of the generated timetable, laid out like the
 * semester timetable's lecture details: the course and its date and time,
 * then every hall with its seats and invigilators. A joint exam is shared
 * with other specialties and its time is set on the joint course page.
 */
function ExamSessionDetails({ drawerData, handleClose }) {
  const kind = useTimetableKind();
  const { slot, date } = drawerData ?? {};
  const joint = isJointSession(slot);
  const halls = slot?.halls ?? [];
  const seats = seatTotals(halls);
  const invigilators = sessionInvigilators(halls);
  const source = sourceLabel(slot);

  return (
    <>
      <div className="drawer-content scrollbar-xs ps-2 pt-3 pb-2 d-flex flex-column gap-3 font-size-sm">
        <section className="border rounded-3 d-flex flex-column" style={card}>
          <div className="d-flex flex-column gap-1 p-2">
            <div className="d-flex align-items-center gap-2 flex-wrap">
              {slot?.course_code && (
                <span className="rounded-pill border px-2 font-size-xs fw-semibold text-iron-500 tabular-nums">
                  {slot.course_code}
                </span>
              )}
              {joint && (
                <Badge variant="primary" showIcon={false}>
                  <span className="d-inline-flex align-items-center gap-1">
                    <Users size={11} /> {tr("Joint {{noun}}", { noun: kind.noun })}
                  </span>
                </Badge>
              )}
              {source && <span className="rounded-pill px-2 font-size-xs text-nowrap bg-iron-100 text-iron-600">{source}</span>}
            </div>
            <span className="fs-6 fw-semibold text-break lh-sm">{show(slot?.course_title)}</span>
            <span className="d-flex align-items-center gap-1 font-size-xs text-iron-500">
              <CalendarClock size={13} className="flex-shrink-0" />
              <span className="tabular-nums">
                {date ? `${formatExamDate(date, "EEEE d MMMM")} · ` : ""}
                {slot?.start_time} – {slot?.end_time}
              </span>
            </span>
            {slot?.teachers?.length > 0 && (
              <span className="d-flex align-items-center gap-1 font-size-xs text-iron-500" style={{ minWidth: 0 }}>
                <GraduationCap size={13} className="flex-shrink-0" />
                <span className="text-truncate">
                  {tr("Taught by {{names}}", { names: slot.teachers.map((person) => person.name ?? tr("Teacher")).join(", ") })}
                </span>
              </span>
            )}
          </div>
          <div className="d-flex flex-row border-top">
            <Fact label={tr("Duration")} value={durationLabel(slot?.duration_minutes)} />
            <Fact label={tr("Candidates")} value={slot?.candidate_count != null ? String(slot.candidate_count) : null} />
            <Fact
              label={tr("Seats used")}
              value={halls.length ? tr("{{used}} of {{capacity}}", { used: seats.used, capacity: seats.capacity }) : null}
              last
            />
          </div>
        </section>

        <Section title={halls.length === 1 ? tr("Hall") : tr("Halls ({{count}})", { count: halls.length })}>
          {halls.length === 0 ? (
            <span className="text-iron-500"><T>No hall was assigned.</T></span>
          ) : (
            <ul className="list-unstyled m-0 d-flex flex-column gap-2">
              {halls.map((hall) => {
                const people = hall.invigilators ?? [];
                const capacity = Number(hall.capacity) || 0;
                const used = Number(hall.candidate_count) || 0;
                return (
                  <li key={hall.hall_id} className="rounded-3 border d-flex flex-column" style={{ ...card, minWidth: 0 }}>
                    <div className="d-flex align-items-center gap-2 p-2" style={{ minWidth: 0 }}>
                      <span
                        className="d-grid place-items-center rounded-3 primary-background-50 color-primary flex-shrink-0"
                        style={{ width: "2.25rem", height: "2.25rem" }}
                      >
                        <MapPin size={16} />
                      </span>
                      <div className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
                        <span className="fw-semibold text-truncate" title={hall.hall_name ?? undefined}>
                          {show(hall.hall_name)}
                        </span>
                        <span className="font-size-xs text-iron-500">
                          {hall.shared
                            ? tr("Shared with another exam at this time")
                            : tr("{{count}} candidates", { count: used })}
                        </span>
                      </div>
                      <span className="font-size-xs text-iron-500 flex-shrink-0 tabular-nums">
                        {tr("{{used}}/{{capacity}} seats", { used, capacity })}
                      </span>
                    </div>
                    <div className="border-top px-2 py-2 d-flex flex-column gap-2">
                      {people.length === 0 ? (
                        <span className="font-size-xs text-iron-500"><T>No invigilator</T></span>
                      ) : (
                        people.map((person) => (
                          <div key={person.invigilator_id ?? person.name} className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
                            <TeacherAvatar teacher={{ name: person.name }} size="1.75rem" />
                            <span className="text-truncate" title={person.name ?? undefined}>{show(person.name)}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          {invigilators.length > 0 && (
            <FlowNote>
              <T>Invigilators never invigilate a course they teach.</T>
            </FlowNote>
          )}
        </Section>

        {joint && (
          <FlowNote>
            {tr("This {{noun}} is shared with other specialties. Its time is set on the {{pageName}} page.", { noun: kind.noun, pageName: kind.joint.pageName })}
          </FlowNote>
        )}
      </div>

      <div className="drawer-footer border-top px-3 py-2 font-size-sm d-flex align-items-center gap-2">
        <Button variant="secondary" className="ms-auto" onClick={handleClose}>
          <T>Done</T>
        </Button>
      </div>
    </>
  );
}

export default ExamSessionDetails;
