import { CalendarDays, ClipboardCheck, Clock, MapPin, Sparkles, Users } from "lucide-react";
import Button from "../components/Buttons/Button";
import TeacherAvatar from "../components/Card/TeacherAvatar";
import { FlowNote } from "../components/CreationFlow/CreationFlow";
import { Fact, Section, show } from "../components/Details/DetailParts";
import { Badge } from "../components/Renderer/badges";
import UsageMeter from "../components/Subscription/UsageMeter";
import T, { tr } from "../i18n/T";
import { formatExamDate } from "./constraints/fields";
import { isJointSession, seatTotals, sessionInvigilators, sourceLabel } from "./ExamSessionCard";
import { useTimetableKind } from "./TimetableKindContext";

const card = { backgroundColor: "var(--surface-card, #fff)" };
const tile = { width: "2.25rem", height: "2.25rem" };

/** "2 h", "1 h 30 min", "45 min". */
const durationLabel = (total) => {
  const value = Number(total);
  if (!Number.isFinite(value) || value <= 0) return null;
  const hours = Math.floor(value / 60);
  const rest = value % 60;
  return [hours && `${hours} h`, rest && `${rest} min`].filter(Boolean).join(" ");
};

const percentOf = (used, capacity) => (capacity > 0 ? Math.round((used / capacity) * 100) : 0);

/** A full hall is normal; the meter turns red only when a hall holds more candidates than seats. */
const seatStatus = (percent) => (percent > 100 ? "critical" : "healthy");

/** How the exam got its time, from the slot's `source`. */
const placementOf = (slot, kind) => {
  switch (slot?.source) {
    case "course_requested_slot":
      return { Icon: Clock, title: tr("Requested time"), text: tr("Placed at the time requested for this course.") };
    case "requested_assignment":
      return { Icon: ClipboardCheck, title: tr("Requested assignment"), text: tr("Placed at the requested time, in the requested halls and with the requested invigilators.") };
    case "required_joint_course_periods":
      return {
        Icon: Users,
        title: tr("Joint {{noun}}", { noun: kind.noun }),
        text: tr("Shared with other specialties. Its time is set on the {{pageName}} page.", { pageName: kind.joint.pageName }),
      };
    default:
      return isJointSession(slot)
        ? { Icon: Users, title: tr("Joint {{noun}}", { noun: kind.noun }), text: tr("Shared with other specialties. Its time is set on the {{pageName}} page.", { pageName: kind.joint.pageName }) }
        : { Icon: Sparkles, title: tr("Placed by the scheduler"), text: tr("At a time when the candidates, a hall and invigilators were all free.") };
  }
};

/** A tinted icon square, as on the semester timetable's lecture details. */
const IconTile = ({ Icon }) => (
  <span className="d-grid place-items-center rounded-3 primary-background-50 color-primary flex-shrink-0" style={tile}>
    <Icon size={16} />
  </span>
);

/**
 * One exam (or resit) of the generated timetable. The time leads, as it is
 * what a timetable is read for; then who teaches the course, how full the
 * halls are, each hall with its location, seats and invigilators, and how
 * the exam got its time.
 */
function ExamSessionDetails({ drawerData, handleClose }) {
  const kind = useTimetableKind();
  const { slot, date } = drawerData ?? {};
  const joint = isJointSession(slot);
  const halls = slot?.halls ?? [];
  const seats = seatTotals(halls);
  const seatPercent = percentOf(seats.used, seats.capacity);
  const invigilators = sessionInvigilators(halls);
  const teachers = slot?.teachers ?? [];
  const candidates = Number(slot?.candidate_count) || 0;
  const source = sourceLabel(slot);
  const placement = placementOf(slot, kind);
  const perInvigilator = invigilators.length ? Math.ceil(candidates / invigilators.length) : null;

  return (
    <>
      <div className="drawer-content scrollbar-xs ps-2 pt-3 pb-2 d-flex flex-column gap-3 font-size-sm">
        <section className="border rounded-3 d-flex flex-column" style={card}>
          <div className="d-flex flex-column gap-2 p-2">
            <div className="d-flex flex-column gap-1">
              <div className="d-flex align-items-center gap-2 flex-wrap">
                {slot?.course_code && (
                  <span className="rounded-pill border px-2 font-size-xs fw-semibold text-iron-500 tabular-nums">{slot.course_code}</span>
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
            </div>
            <div className="d-flex flex-column">
              <span className="fs-5 fw-semibold tabular-nums lh-sm">
                {slot?.start_time} – {slot?.end_time}
              </span>
              {date && (
                <span className="d-flex align-items-center gap-1 font-size-xs text-iron-500">
                  <CalendarDays size={13} className="flex-shrink-0" />
                  {formatExamDate(date, "EEEE d MMMM yyyy")}
                </span>
              )}
            </div>
          </div>
          <div className="d-flex flex-row border-top">
            <Fact label={tr("Duration")} value={durationLabel(slot?.duration_minutes)} />
            <Fact label={tr("Credit units")} value={slot?.credit != null ? String(slot.credit) : null} />
            <Fact label={tr("Candidates")} value={slot?.candidate_count != null ? String(slot.candidate_count) : null} last />
          </div>
        </section>

        <Section title={tr("Taught by")}>
          {teachers.length === 0 ? (
            <div className="d-flex align-items-center gap-2 rounded-3 border p-2" style={card}>
              <div className="course-card__avatar-empty flex-shrink-0" style={tile} aria-hidden="true" />
              <span className="text-iron-500"><T>No teacher is assigned to this course.</T></span>
            </div>
          ) : (
            <ul className="list-unstyled m-0 rounded-3 border d-flex flex-column" style={card}>
              {teachers.map((teacher, index) => (
                <li
                  key={teacher.teacher_id ?? teacher.name}
                  className={`d-flex align-items-center gap-2 p-2 ${index ? "border-top" : ""}`}
                  style={{ minWidth: 0 }}
                >
                  <TeacherAvatar teacher={teacher} size="2.25rem" />
                  <div className="d-flex flex-column" style={{ minWidth: 0 }}>
                    <span className="fw-semibold text-truncate" title={teacher.name ?? undefined}>{show(teacher.name)}</span>
                    <span className="font-size-xs text-iron-500"><T>Course lecturer</T></span>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {teachers.length > 0 && (
            <FlowNote>
              <T>Teachers of a course never invigilate its exam.</T>
            </FlowNote>
          )}
        </Section>

        <Section title={tr("Seating")}>
          <div className="rounded-3 border d-flex flex-column" style={card}>
            <div className="d-flex flex-column gap-2 p-2">
              <div className="d-flex align-items-baseline justify-content-between gap-2">
                <span className="tabular-nums">
                  <span className="fw-semibold">{seats.used}</span>
                  <span className="text-iron-500"> {tr("of {{count}} seats used", { count: seats.capacity })}</span>
                </span>
                {seats.capacity > 0 && (
                  <span className="font-size-xs text-iron-500 tabular-nums flex-shrink-0">
                    {tr("{{count}} free", { count: Math.max(0, seats.capacity - seats.used) })}
                  </span>
                )}
              </div>
              <UsageMeter trackClassName="bg-iron-100" percent={seatPercent} status={seatStatus(seatPercent)} label={tr("Seats used")} />
            </div>
            <div className="d-flex flex-row border-top">
              <Fact label={tr("Halls")} value={String(halls.length)} />
              <Fact label={tr("Invigilators")} value={String(invigilators.length)} />
              <Fact
                label={tr("Per invigilator")}
                value={perInvigilator != null ? tr("{{count}} candidates", { count: perInvigilator }) : null}
                last
              />
            </div>
          </div>
        </Section>

        <Section title={halls.length === 1 ? tr("Hall") : tr("Halls ({{count}})", { count: halls.length })}>
          {halls.length === 0 ? (
            <span className="text-iron-500"><T>No hall was assigned.</T></span>
          ) : (
            <ul className="list-unstyled m-0 d-flex flex-column gap-2">
              {halls.map((hall) => {
                const people = hall.invigilators ?? [];
                const capacity = Number(hall.capacity) || 0;
                const used = Number(hall.candidate_count) || 0;
                const percent = percentOf(used, capacity);
                return (
                  <li key={hall.hall_id} className="rounded-3 border d-flex flex-column" style={{ ...card, minWidth: 0 }}>
                    <div className="d-flex flex-column gap-2 p-2">
                      <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
                        <IconTile Icon={MapPin} />
                        <div className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
                          <span className="fw-semibold text-truncate" title={hall.hall_name ?? undefined}>{show(hall.hall_name)}</span>
                          <span className="font-size-xs text-iron-500 text-truncate" title={hall.location ?? undefined}>
                            {hall.location || <T>No location set</T>}
                          </span>
                        </div>
                        <span className="font-size-xs text-iron-500 flex-shrink-0 tabular-nums text-nowrap">
                          {tr("{{used}}/{{capacity}} seats", { used, capacity })}
                        </span>
                      </div>
                      <UsageMeter trackClassName="bg-iron-100" percent={percent} status={seatStatus(percent)} label={tr("Seats used in {{hall}}", { hall: hall.hall_name ?? "" })} />
                      {hall.shared && (
                        <span className="align-self-start rounded-pill px-2 font-size-xs bg-iron-100 text-iron-600">
                          <T>Shared with another exam at this time</T>
                        </span>
                      )}
                    </div>
                    <div className="border-top p-2 d-flex flex-column gap-2">
                      {people.length === 0 ? (
                        <span className="font-size-xs text-iron-500"><T>No invigilator</T></span>
                      ) : (
                        people.map((person) => (
                          <div key={person.invigilator_id ?? person.name} className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
                            <TeacherAvatar teacher={{ name: person.name }} size="1.75rem" />
                            <span className="text-truncate flex-grow-1" title={person.name ?? undefined}>{show(person.name)}</span>
                            <span className="font-size-xs text-iron-400 flex-shrink-0"><T>Invigilator</T></span>
                          </div>
                        ))
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Section>

        <Section title={tr("How it was scheduled")}>
          <div className="d-flex align-items-center gap-2 rounded-3 border p-2" style={{ ...card, minWidth: 0 }}>
            <IconTile Icon={placement.Icon} />
            <div className="d-flex flex-column" style={{ minWidth: 0 }}>
              <span className="fw-semibold">{placement.title}</span>
              <span className="font-size-xs text-iron-500">{placement.text}</span>
            </div>
          </div>
        </Section>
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
