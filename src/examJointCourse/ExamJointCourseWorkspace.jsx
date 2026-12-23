import { ArrowRight, CalendarX2, CircleCheck, ShieldAlert, ShieldCheck, Users } from "lucide-react";
import { useState } from "react";
import { useDispatch } from "react-redux";
import DrawerTrigger from "../components/drawer/DrawerTrigger";
import TermDropdown from "../components/JointCourseTimetable/TermDropdown";
import { formatExamDate } from "../examTimetable/constraints/fields";
import GenerateJointExamTimeDrawer from "./GenerateJointExamTimeDrawer";
import { useJointCourseKind, useJointCourseState } from "./jointCourseKinds";
import Button from "../components/Buttons/Button";
import { DRAWER_SIZE, MODAL_SIZE } from "@/constants/ui";
import CustomModal from "../components/Modals/Modal";
import { formatDuration, formatTime } from "../utils/semesterTimetable/timeUtils";
import LinkedSpecialtiesDialog, { examNoun, linkedSpecialties } from "./steps/LinkedSpecialtiesDialog";
import SchedulingCautionsDrawer, { schedulingCautions } from "./SchedulingCautionsDrawer";
/** Right side of the joint exam page: the selected joint exam and its one time. */
function ExamJointCourseWorkspace() {
  const kind = useJointCourseKind();
  const dispatch = useDispatch();
  const { term, selectedCourseId } = useJointCourseState((state) => state);
  const termsQuery = kind.hooks.useTerms();
  const { data } = kind.hooks.useTerm(term);
  const course = (data?.data?.courses ?? []).find((item) => item.id === selectedCourseId);

  return (
    <div style={{ width: "75%", height: "100%" }} className="d-flex flex-column align-items-center px-2 gap-2">
      {/* The selected course on the left, the academic year and exam it belongs to on the right. */}
      <div className="d-flex flex-row flex-wrap align-items-center justify-content-between column-gap-3 row-gap-2 w-100 pt-1">
        {course ? (
          <div className="d-flex flex-column" style={{ minWidth: 0 }}>
            <span className="fw-semibold font-size-md text-truncate">{course.course?.title}</span>
            <span className="text-iron-500 font-size-xs">
              {/* With a time, the exam type is shown with it in the card below. */}
              {[course.course?.code, course.slot ? null : course.exam_type?.name].filter(Boolean).join(" · ")}
            </span>
          </div>
        ) : (
          <span />
        )}
        <TermDropdown
          value={term}
          onChange={(value) => dispatch(kind.actions.setTerm(value))}
          termsQuery={termsQuery}
          text={kind.copy.term}
          meta={kind.copy.termMeta}
          width="min(24rem, 100%)"
        />
      </div>
      {!course ? (
        <Placeholder
          text={term ? kind.copy.selectHint : kind.copy.noTermHint}
        />
      ) : (
        <CourseDetails course={course} />
      )}
    </div>
  );
}

function FindTimeButton({ course, label, variant = "pressable", size }) {
  return (
    <DrawerTrigger drawerChildren={GenerateJointExamTimeDrawer} drawerData={{ course }} showHeader={false} closeOnOutsideClick={false} size={DRAWER_SIZE.LG}>
      <Button variant={variant} size={size} icon="lucide:sparkles">
        {label}
      </Button>
    </DrawerTrigger>
  );
}

function Placeholder({ text, children }) {
  return (
    <div className="d-flex flex-grow-1 align-items-center justify-content-center">
      <div className="d-flex flex-column align-items-center gap-2 text-center">
        <img src="/sss-maskot/timetable.png" alt="sss-timetable-maskot" style={{ height: "150px", width: "150px", objectFit: "contain" }} />
        <p className="mb-0 text-iron-500" style={{ maxWidth: "26rem" }}>{text}</p>
        {children}
      </div>
    </div>
  );
}

/** The time card and the rows under it keep a readable width instead of spanning the page. */
const CARD_MAX_WIDTH = "40rem";

/** One line of the summary: an icon, a label with its count, and the action that shows the details. */
function SummaryRow({ icon: RowIcon, tone, label, children, action }) {
  return (
    <div className="d-flex flex-row flex-wrap align-items-center justify-content-between column-gap-3 row-gap-1 py-2">
      <div className="d-flex flex-row align-items-center gap-2" style={{ minWidth: 0 }}>
        <RowIcon size={16} strokeWidth={1.75} aria-hidden="true" className={`flex-shrink-0 ${tone ?? "text-iron-500"}`} />
        <span className={`fw-medium ${tone ?? "text-iron-900"}`}>{label}</span>
        {children}
      </div>
      {action}
    </div>
  );
}

/**
 * The selected joint exam in three parts: its time (or how to set one), who sits it, and what still needs
 * attention. The specialty list and the cautions open on demand.
 */
function CourseDetails({ course }) {
  const { copy, hooks } = useJointCourseKind();
  const remove = hooks.useRemove();
  const [showSpecialties, setShowSpecialties] = useState(false);
  const slot = course.slot;
  const { included, excluded } = linkedSpecialties(course);
  const cautions = schedulingCautions(course, copy);
  const noun = examNoun(course.exam_type);

  return (
    <section className="w-100 d-flex flex-column gap-3 pt-2 flex-grow-1 font-size-sm" style={{ minHeight: 0, overflowY: "auto" }}>
      {slot ? (
        <div className="card rounded-4 border-1 border-solid border-iron-200 bg-white d-flex flex-row flex-wrap align-items-center justify-content-between gap-3" style={{ padding: "1rem 1.125rem", maxWidth: CARD_MAX_WIDTH }}>
          <div className="d-flex flex-column" style={{ gap: 2 }}>
            <span className="d-inline-flex align-items-center gap-1 font-size-xs fw-medium text-fern-600">
              <CircleCheck size={13} aria-hidden="true" /> {course.status_label ?? "Time set"}
            </span>
            <span className="fw-semibold" style={{ fontSize: "1.0625rem" }}>{formatExamDate(slot.date, "EEEE d MMMM yyyy")}</span>
            <span className="tabular-nums">
              {formatTime(slot.start_time)} – {formatTime(slot.end_time)}
              <span className="text-iron-500"> · {formatDuration(slot.duration_minutes)}</span>
            </span>
            <span className="font-size-xs text-iron-500">
              {copy.category} · {course.exam_type?.name}
            </span>
          </div>
          <div className="d-flex flex-row align-items-center gap-2">
            <Button variant="ghost" size="sm" disabled={remove.isPending} onClick={() => remove.mutate({ examJointCourseId: course.id })}>
              {remove.isPending ? "Removing…" : "Remove time"}
            </Button>
            <FindTimeButton course={course} label="Change time" variant="outline" size="sm" />
          </div>
        </div>
      ) : (
        <div className="card rounded-4 border-1 border-solid border-iron-200 bg-white d-flex flex-row flex-wrap align-items-center justify-content-between gap-3" style={{ padding: "1rem 1.125rem", maxWidth: CARD_MAX_WIDTH }}>
          <div className="d-flex flex-row align-items-start gap-2" style={{ maxWidth: "34rem" }}>
            <CalendarX2 size={18} strokeWidth={1.75} aria-hidden="true" className="flex-shrink-0 text-iron-500" style={{ marginTop: 1 }} />
            <div className="d-flex flex-column" style={{ gap: 2 }}>
              <span className="fw-semibold">No time yet</span>
              <span className="font-size-xs text-iron-500">{copy.noTime}</span>
            </div>
          </div>
          <FindTimeButton course={course} label="Find a time" />
        </div>
      )}

      <div className="d-flex flex-column w-100" style={{ maxWidth: CARD_MAX_WIDTH }}>
        <SummaryRow
          icon={Users}
          label="Participating specialties"
          action={
            <Button variant="link" size="sm" iconRight={ArrowRight} onClick={() => setShowSpecialties(true)} aria-haspopup="dialog">
              View all
            </Button>
          }
        >
          <span className="text-iron-500">· {included.length}</span>
          {excluded.length > 0 && (
            <span className="font-size-xs text-iron-500">
              ({excluded.length} without a {noun})
            </span>
          )}
        </SummaryRow>

        <div className="border-top" />

        {cautions.length > 0 ? (
          <SummaryRow
            icon={ShieldAlert}
            tone="text-old-lace-700"
            label="Scheduling cautions"
            action={
              <DrawerTrigger drawerChildren={SchedulingCautionsDrawer} drawerData={{ course, copy }} title="Scheduling cautions" size={DRAWER_SIZE.MD}>
                <Button variant="link" size="sm" iconRight={ArrowRight}>
                  View details
                </Button>
              </DrawerTrigger>
            }
          >
            <span className="text-old-lace-700">· {cautions.length}</span>
          </SummaryRow>
        ) : (
          <SummaryRow icon={ShieldCheck} label="Scheduling cautions">
            <span className="text-iron-500">· None</span>
          </SummaryRow>
        )}
      </div>

      <CustomModal show={showSpecialties} handleClose={() => setShowSpecialties(false)} size={MODAL_SIZE.MD}>
        <LinkedSpecialtiesDialog course={course} title="Participating specialties" handleClose={() => setShowSpecialties(false)} />
      </CustomModal>
    </section>
  );
}

export default ExamJointCourseWorkspace;
