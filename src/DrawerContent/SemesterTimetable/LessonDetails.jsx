import { BookOpen, Clock, MapPin, Trash2, User, Users } from "lucide-react";
import { useState } from "react";
import Button from "../../components/Buttons/Button";
import { FlowNote } from "../../components/CreationFlow/CreationFlow";
import { Fact, Section, show } from "../../components/Details/DetailParts";
import { Badge } from "../../components/Renderer/badges";
import { useDeleteTimetableSlot } from "../../hooks/semesterTimetable/useDeleteTimetableSlot";
import T, { tr } from "../../i18n/T";
import { isJointSlot } from "../../utils/semesterTimetable/timetableSlots";

const dayLabel = (day) => (day ? day.charAt(0).toUpperCase() + day.slice(1) : "");

/**
 * One lesson of the semester timetable grid: course, time, teacher and hall.
 * A lesson can be deleted (its period becomes free); a joint course lesson is
 * shared with other specialties and is changed on the joint course page.
 */
function LessonDetails({ drawerData, handleClose }) {
  const { slot, day, versionId } = drawerData ?? {};
  const joint = isJointSlot(slot);
  const [confirming, setConfirming] = useState(false);
  const { mutate: deleteSlot, isPending } = useDeleteTimetableSlot();
  const sharedWith = slot?.joint_course?.shared_with ?? [];
  const time = `${slot?.start_time} – ${slot?.end_time}`;

  const remove = () =>
    deleteSlot(
      { versionId, day, startTime: slot?.start_time },
      { onSuccess: () => handleClose?.() },
    );

  return (
    <>
      <div className="drawer-content scrollbar-xs ps-2 pt-3 pb-2 d-flex flex-column gap-3 font-size-sm">
        <section className="border rounded-3 d-flex flex-column" style={{ backgroundColor: "var(--surface-card, #fff)" }}>
          <div className="d-flex align-items-start gap-2 p-2">
            <span
              className="d-grid place-items-center rounded-3 primary-background-50 color-primary flex-shrink-0"
              style={{ width: "2.5rem", height: "2.5rem" }}
            >
              <BookOpen size={18} strokeWidth={1.75} />
            </span>
            <div className="d-flex flex-column gap-1 flex-grow-1" style={{ minWidth: 0 }}>
              <span className="fs-6 fw-semibold text-break lh-sm">{show(slot?.course_name)}</span>
              <span className="font-size-xs text-iron-500 d-flex align-items-center gap-1">
                <Clock size={12} className="flex-shrink-0" />
                <span className="tabular-nums">{dayLabel(day)} · {time}</span>
              </span>
            </div>
            {joint && (
              <Badge variant="primary" label={tr("Joint course")} showIcon={false} />
            )}
          </div>
          <div className="d-flex flex-row border-top">
            <Fact label={tr("Credit")} value={slot?.course_credit != null ? String(slot.course_credit) : null} />
            <Fact label={tr("Hall seats")} value={slot?.hall_capacity != null ? String(slot.hall_capacity) : null} />
            <Fact label={joint ? tr("Periods") : tr("Type")} value={joint ? String(slot?.period_count ?? 1) : tr("Lesson")} last />
          </div>
        </section>

        <Section title={tr("Who and where")}>
          <div className="d-flex flex-column gap-2">
            <Row icon={User} label={tr("Teacher")} value={slot?.teacher_name} />
            <Row icon={MapPin} label={tr("Hall")} value={[slot?.hall_name, slot?.hall_location].filter(Boolean).join(" · ")} />
          </div>
        </Section>

        {joint && (
          <Section title={tr("Shared with")}>
            <div className="d-flex flex-column gap-2">
              {sharedWith.length ? (
                sharedWith.map((specialty) => (
                  <Row
                    key={specialty.specialty_id ?? specialty.label}
                    icon={Users}
                    label={specialty.level_name ?? tr("Specialty")}
                    value={specialty.specialty_name ?? specialty.label}
                  />
                ))
              ) : (
                <span className="text-iron-500"><T>Other specialties</T></span>
              )}
              <FlowNote>
                <T>Joint course lessons can't be deleted here. Change their time on the joint course timetable page.</T>
              </FlowNote>
            </div>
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
              <T>Delete this lesson? Its period becomes free.</T>
            </span>
            <Button variant="secondary" onClick={() => setConfirming(false)} disabled={isPending}>
              <T>Keep</T>
            </Button>
            <Button danger icon={Trash2} onClick={remove} loading={isPending}>
              <T>Delete lesson</T>
            </Button>
          </>
        ) : (
          <>
            <Button variant="ghost" danger icon={Trash2} className="me-auto" onClick={() => setConfirming(true)}>
              <T>Delete lesson</T>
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

function Row({ icon: Icon, label, value }) {
  return (
    <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
      <span className="d-grid place-items-center rounded-3 border text-iron-400 flex-shrink-0" style={{ width: "2rem", height: "2rem" }}>
        <Icon size={14} />
      </span>
      <div className="d-flex flex-column" style={{ minWidth: 0 }}>
        <span className="font-size-xs text-iron-500">{label}</span>
        <span className="fw-medium text-truncate" title={value || undefined}>{show(value)}</span>
      </div>
    </div>
  );
}

export default LessonDetails;
