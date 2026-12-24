import { CalendarClock, MapPin, Trash2, Users } from "lucide-react";
import { useState } from "react";
import Button from "../../components/Buttons/Button";
import TeacherAvatar from "../../components/Card/TeacherAvatar";
import { FlowNote } from "../../components/CreationFlow/CreationFlow";
import { Fact, Section, show } from "../../components/Details/DetailParts";
import { Badge } from "../../components/Renderer/badges";
import { useDeleteTimetableSlot } from "../../hooks/semesterTimetable/useDeleteTimetableSlot";
import T, { tr } from "../../i18n/T";
import { isJointSlot } from "../../utils/semesterTimetable/timetableSlots";

const dayLabel = (day) => (day ? day.charAt(0).toUpperCase() + day.slice(1) : "");

const minutes = (time) => {
  const match = /^(\d{1,2}):(\d{2})/.exec(time ?? "");
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
};

/** "2 h", "1 h 30 min", "45 min". */
const durationLabel = (start, end) => {
  const from = minutes(start);
  const to = minutes(end);
  if (from === null || to === null || to <= from) return null;
  const total = to - from;
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  return [hours && `${hours} h`, rest && `${rest} min`].filter(Boolean).join(" ");
};

const card = { backgroundColor: "var(--surface-card, #fff)" };

/**
 * One lecture of the semester timetable: course, time, lecturer and venue,
 * and for a joint course the specialties that attend it. A lecture can be
 * removed (its time slot becomes free); a joint course lecture is shared
 * with other specialties and is changed on the joint course timetable page.
 */
function LessonDetails({ drawerData, handleClose }) {
  const { slot, day, versionId } = drawerData ?? {};
  const joint = isJointSlot(slot);
  const [confirming, setConfirming] = useState(false);
  const { mutate: deleteSlot, isPending } = useDeleteTimetableSlot();
  const sharedWith = slot?.joint_course?.shared_with ?? [];
  const duration = durationLabel(slot?.start_time, slot?.end_time);

  const remove = () =>
    deleteSlot({ versionId, day, startTime: slot?.start_time }, { onSuccess: () => handleClose?.() });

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
                    <Users size={11} /> <T>Joint course</T>
                  </span>
                </Badge>
              )}
            </div>
            <span className="fs-6 fw-semibold text-break lh-sm">{show(slot?.course_name)}</span>
            <span className="d-flex align-items-center gap-1 font-size-xs text-iron-500">
              <CalendarClock size={13} className="flex-shrink-0" />
              <span className="tabular-nums">
                {dayLabel(day)} · {slot?.start_time} – {slot?.end_time}
              </span>
            </span>
          </div>
          <div className="d-flex flex-row border-top">
            <Fact label={tr("Credit units")} value={slot?.course_credit != null ? String(slot.course_credit) : null} />
            <Fact label={tr("Duration")} value={duration} />
            <Fact
              label={joint ? tr("Periods") : tr("Venue capacity")}
              value={joint ? String(slot?.period_count ?? 1) : slot?.hall_capacity != null ? tr("{{count}} seats", { count: slot.hall_capacity }) : null}
              last
            />
          </div>
        </section>

        <Section title={tr("Lecturer")}>
          <div className="d-flex align-items-center gap-2 rounded-3 border p-2" style={{ ...card, minWidth: 0 }}>
            <TeacherAvatar teacher={{ name: slot?.teacher_name }} size="2.25rem" />
            <div className="d-flex flex-column" style={{ minWidth: 0 }}>
              <span className="fw-semibold text-truncate" title={slot?.teacher_name ?? undefined}>{show(slot?.teacher_name)}</span>
              <span className="font-size-xs text-iron-500"><T>Course lecturer</T></span>
            </div>
          </div>
        </Section>

        <Section title={tr("Venue")}>
          <div className="d-flex align-items-center gap-2 rounded-3 border p-2" style={{ ...card, minWidth: 0 }}>
            <span
              className="d-grid place-items-center rounded-3 primary-background-50 color-primary flex-shrink-0"
              style={{ width: "2.25rem", height: "2.25rem" }}
            >
              <MapPin size={16} />
            </span>
            <div className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
              <span className="fw-semibold text-truncate" title={slot?.hall_name ?? undefined}>{show(slot?.hall_name)}</span>
              <span className="font-size-xs text-iron-500 text-truncate" title={slot?.hall_location ?? undefined}>
                {slot?.hall_location || <T>No location set</T>}
              </span>
            </div>
            {joint && slot?.hall_capacity != null && (
              <span className="font-size-xs text-iron-500 flex-shrink-0 tabular-nums">
                {tr("{{count}} seats", { count: slot.hall_capacity })}
              </span>
            )}
          </div>
        </Section>

        {joint && (
          <Section title={tr("Shared with {{count}} specialties", { count: sharedWith.length || "other" })}>
            {sharedWith.length > 0 && (
              <ul
                className="list-unstyled m-0 rounded-3 border d-flex flex-column scrollbar-sm overflow-auto"
                style={{ ...card, maxHeight: "15rem" }}
              >
                {sharedWith.map((specialty, index) => (
                  <li
                    key={specialty.specialty_id ?? specialty.label}
                    className={`d-flex align-items-center justify-content-between gap-2 px-2 py-2 ${index ? "border-top" : ""}`}
                    style={{ minWidth: 0 }}
                  >
                    <span className="text-truncate" title={specialty.specialty_name ?? specialty.label}>
                      {specialty.specialty_name ?? specialty.label}
                    </span>
                    {specialty.level_name && (
                      <span className="font-size-xs text-iron-500 text-nowrap flex-shrink-0">{specialty.level_name}</span>
                    )}
                  </li>
                ))}
              </ul>
            )}
            <FlowNote>
              <T>A joint course lecture can't be removed here. Change it on the joint course timetable page.</T>
            </FlowNote>
          </Section>
        )}
      </div>

      <div className="drawer-footer border-top px-3 py-2 font-size-sm d-flex align-items-center gap-2">
        {joint || !versionId ? (
          <Button variant="secondary" className="ms-auto" onClick={handleClose}>
            <T>Done</T>
          </Button>
        ) : confirming ? (
          <>
            <span className="text-iron-500 font-size-xs me-auto" style={{ minWidth: 0 }}>
              <T>Remove this lecture? Its time slot becomes free.</T>
            </span>
            <Button variant="secondary" onClick={() => setConfirming(false)} disabled={isPending}>
              <T>Keep</T>
            </Button>
            <Button danger icon={Trash2} onClick={remove} loading={isPending}>
              <T>Remove lecture</T>
            </Button>
          </>
        ) : (
          <>
            <Button variant="ghost" danger icon={Trash2} className="me-auto" onClick={() => setConfirming(true)}>
              <T>Remove lecture</T>
            </Button>
            <Button variant="secondary" onClick={handleClose}>
              <T>Done</T>
            </Button>
          </>
        )}
      </div>
    </>
  );
}

export default LessonDetails;
