import { CalendarClock, ShieldCheck, Sparkles, Trash2, Users } from "lucide-react";
import Button from "../components/Buttons/Button";
import { Fact } from "../components/Details/DetailParts";
import { Badge } from "../components/Renderer/badges";
import { formatExamDate } from "../examTimetable/constraints/fields";
import { formatDuration, formatTime } from "../utils/semesterTimetable/timeUtils";
import { useJointCourseKind } from "./jointCourseKinds";
import { CautionRow, SEVERITY, schedulingCautions } from "./SchedulingCautionsDrawer";
import { examNoun, linkedSpecialties, SpecialtyRow } from "./steps/LinkedSpecialtiesDialog";
import T, { tr } from "../i18n/T";

const card = { backgroundColor: "var(--surface-card, #fff)" };

/**
 * Everything about a joint exam (or joint resit) with a time: when it is,
 * who sits it and what still needs attention, with its actions in the footer.
 * `drawerData`: { course, onChangeTime, onRemove, removing }.
 */
export default function JointExamDetailsDrawer({ drawerData, handleClose }) {
  const { course, onChangeTime, onRemove, removing } = drawerData;
  const { copy } = useJointCourseKind();
  const slot = course.slot;
  const noun = examNoun(course.exam_type);
  const { all, included, excluded } = linkedSpecialties(course);
  const cautions = schedulingCautions(course, copy);
  const candidates = included.reduce((sum, item) => sum + (Number(item.candidates) || 0), 0);

  return (
    <>
      <div className="drawer-content scrollbar-xs ps-2 pt-2 pb-2 d-flex flex-column gap-3 font-size-sm">
        <section className="border rounded-3 d-flex flex-column" style={card}>
          <div className="d-flex align-items-start gap-2 p-2">
            <span className="d-grid place-items-center rounded-3 primary-background-50 color-primary flex-shrink-0" style={{ width: "2.5rem", height: "2.5rem" }}>
              <CalendarClock size={18} strokeWidth={1.75} />
            </span>
            <div className="d-flex flex-column gap-1 flex-grow-1" style={{ minWidth: 0 }}>
              <span className="fs-6 fw-semibold text-break lh-sm">{course.course?.title}</span>
              <span className="font-size-xs text-iron-500 text-truncate">
                {[course.course?.code, copy.category, course.exam_type?.name].filter(Boolean).join(" · ")}
              </span>
            </div>
            <Badge variant="success" className="text-nowrap flex-shrink-0">{course.status_label ?? tr("Time set")}</Badge>
          </div>
          {slot && (
            <div className="border-top px-2 py-2 d-flex flex-column gap-1">
              <span className="fs-5 fw-semibold tabular-nums lh-sm">
                {formatTime(slot.start_time)} – {formatTime(slot.end_time)}
              </span>
              <span className="text-iron-500">{formatExamDate(slot.date, "EEEE d MMMM yyyy")}</span>
            </div>
          )}
          <div className="d-flex border-top">
            <Fact label={tr("Duration")} value={slot ? formatDuration(slot.duration_minutes) : null} />
            <Fact label={tr("Specialties")} value={`${included.length} of ${all.length}`} />
            <Fact label={tr("Candidates")} value={candidates || null} last />
          </div>
        </section>

        <section className="d-flex flex-column gap-1" aria-label={tr("Participating specialties")}>
          <span className="font-size-xs fw-semibold text-iron-500 d-inline-flex align-items-center gap-1">
            <Users size={13} aria-hidden="true" /> Participating specialties · {included.length}
          </span>
          <ul className="list-unstyled m-0 border rounded-3 px-2" style={card}>
            {all.map((specialty, index) => (
              <SpecialtyRow key={specialty.key ?? index} specialty={specialty} noun={noun} last={index === all.length - 1} />
            ))}
          </ul>
          {excluded.length > 0 && (
            <span className="font-size-xs text-iron-500">
              <T>Students of a specialty that is not included are not checked for free times.</T>
            </span>
          )}
        </section>

        <section className="d-flex flex-column gap-1" aria-label={tr("Scheduling cautions")}>
          <span className="font-size-xs fw-semibold text-iron-500">Scheduling cautions · {cautions.length}</span>
          {cautions.length === 0 ? (
            <span className="d-flex align-items-center gap-2 border rounded-3 p-2 text-fern-600" style={card}>
              <ShieldCheck size={16} aria-hidden="true" /> <T>Nothing needs attention.</T>
            </span>
          ) : (
            <ul className="list-unstyled m-0 border rounded-3 px-2" style={card}>
              {cautions
                .sort((a, b) => Object.keys(SEVERITY).indexOf(a.severity) - Object.keys(SEVERITY).indexOf(b.severity))
                .map((caution, index) => (
                  <CautionRow key={caution.key} caution={caution} last={index === cautions.length - 1} />
                ))}
            </ul>
          )}
        </section>
      </div>

      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-row align-items-center justify-content-between gap-2 w-100 p-2 border-top">
          <Button variant="ghost" onClick={() => handleClose?.()}><T>Close</T></Button>
          <div className="d-flex flex-row align-items-center gap-2">
            <Button variant="ghost" danger icon={Trash2} disabled={removing} onClick={() => onRemove?.(handleClose)}>
              {removing ? tr("Removing…") : tr("Remove time")}
            </Button>
            <Button icon={Sparkles} onClick={() => onChangeTime?.()}><T>Change time</T></Button>
          </div>
        </div>
      </div>
    </>
  );
}
