import { CircleCheck, Clock, ShieldAlert, ShieldCheck, Sparkles, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { useDispatch } from "react-redux";
import DrawerTrigger from "../components/drawer/DrawerTrigger";
import { Drawer } from "../components/drawer/Drawer";
import CustomTooltip from "../components/Tooltips/Tooltip";
import JointExamDetailsDrawer from "./JointExamDetailsDrawer";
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
import { tr } from "../i18n/T";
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
      <div className="d-flex flex-row justify-content-center w-100">
        <TermDropdown value={term} onChange={(value) => dispatch(kind.actions.setTerm(value))} termsQuery={termsQuery} text={kind.copy.term} meta={kind.copy.termMeta} />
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

function Placeholder({ title, text, children }) {
  return (
    <div className="d-flex flex-grow-1 align-items-center justify-content-center">
      <div className="d-flex flex-column align-items-center gap-2 text-center">
        <img src="/sss-maskot/timetable.png" alt="sss-timetable-maskot" style={{ height: "150px", width: "150px", objectFit: "contain" }} />
        {title && <span className="fw-semibold font-size-md">{title}</span>}
        <p className="mb-0 text-iron-500" style={{ maxWidth: "26rem" }}>{text}</p>
        {children}
      </div>
    </div>
  );
}

/** The time card, in the semester timetable's card size. */
const CARD_WIDTH = "min(100%, 24rem)";

/** An icon action of the time card, named by the app's tooltip. Clicks don't open the card. */
function CardAction({ label, icon, onClick, danger, disabled }) {
  return (
    <CustomTooltip tooltipText={label} placement="top">
      <span className="d-inline-flex" onClick={(event) => event.stopPropagation()} onKeyDown={(event) => event.stopPropagation()}>
        <Button variant="ghost" size="sm" icon={icon} danger={danger} disabled={disabled} aria-label={label} onClick={onClick} />
      </span>
    </CustomTooltip>
  );
}

/**
 * The joint exam's time in the semester timetable's card style: the course and
 * its exam type, the date, then the time pinned to the bottom. Changing and
 * removing the time are icon actions; clicking the card opens the details.
 */
function JointSlotCard({ course, onOpen, onChangeTime, onRemove, removing }) {
  const { copy } = useJointCourseKind();
  const slot = course.slot;
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`${course.course?.title ?? copy.category}: details`}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onOpen();
        }
      }}
      className="card font-size-sm p-2 d-flex flex-column gap-2 shadow-sm border-none border pointer-cursor hover-bg-iron-50"
      style={{ width: CARD_WIDTH, borderRadius: "0.85rem" }}
    >
      <div className="d-flex flex-row align-items-start justify-content-between gap-2">
        <div className="d-flex flex-column" style={{ minWidth: 0 }}>
          <span className="d-inline-flex align-items-center gap-1 font-size-xs fw-medium text-fern-600">
            <CircleCheck size={12} aria-hidden="true" /> {course.status_label ?? tr("Time set")}
          </span>
          <span className="fw-semibold text-truncate" title={formatExamDate(slot.date, "EEEE d MMMM yyyy")}>
            {formatExamDate(slot.date, "EEE d MMM yyyy")}
          </span>
          <span className="font-size-xs text-iron-500 text-truncate" title={`${copy.category} · ${course.exam_type?.name ?? ""}`}>
            {[copy.category, course.exam_type?.name].filter(Boolean).join(" · ")}
          </span>
        </div>
        <div className="d-flex flex-row align-items-center flex-shrink-0" style={{ marginRight: "-0.25rem" }}>
          <CardAction label={tr("Change time")} icon={Sparkles} onClick={onChangeTime} />
          <CardAction label={removing ? tr("Removing…") : tr("Remove time")} icon={Trash2} danger disabled={removing} onClick={onRemove} />
        </div>
      </div>
      <div className="d-flex flex-row align-items-center justify-content-between gap-1">
        <span className="d-inline-flex align-items-center gap-1">
          <Clock size={14} aria-hidden="true" className="text-iron-500" />
          <span className="fw-semibold tabular-nums">{formatTime(slot.start_time)} – {formatTime(slot.end_time)}</span>
        </span>
        <span className="font-size-xs text-iron-500">{formatDuration(slot.duration_minutes)}</span>
      </div>
    </div>
  );
}

/**
 * One summary in the header: an icon, a label and its count. The whole thing is the button that opens the
 * details; with `interactive={false}` (nothing to open) it is plain text.
 */
function SummaryItem({ icon: ItemIcon, tone, label, count, title, onClick, interactive = true }) {
  const content = (
    <>
      <ItemIcon size={16} strokeWidth={1.75} aria-hidden="true" className={`flex-shrink-0 ${tone ?? "text-iron-500"}`} />
      <span className={`fw-medium text-nowrap ${tone ?? "text-iron-900"}`}>{label}</span>
      <span className={`text-nowrap ${tone ?? "text-iron-500"}`}>· {count}</span>
    </>
  );
  const className = "d-inline-flex flex-row align-items-center gap-2 px-2 py-1 rounded-3 font-size-sm";
  if (!interactive) {
    return <span className={className} title={title}>{content}</span>;
  }
  return (
    <button type="button" className={`${className} border-0 transparent-bg hover-bg-iron-100 pointer-cursor`} title={title} onClick={onClick} aria-haspopup="dialog">
      {content}
    </button>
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
  // The details drawer, or the find-a-time drawer opened from the card or the details.
  const [panel, setPanel] = useState(null);
  const slot = course.slot;
  const { included, excluded } = linkedSpecialties(course);
  const cautions = schedulingCautions(course, copy);
  const noun = examNoun(course.exam_type);

  return (
    <section className="w-100 d-flex flex-column gap-3 pt-2 flex-grow-1 font-size-sm" style={{ minHeight: 0, overflowY: "auto" }}>
      {/* The course on the left; who sits it and what needs attention on the far right. */}
      <div className="d-flex flex-row flex-wrap align-items-start justify-content-between column-gap-4 row-gap-2">
        <div className="d-flex flex-column" style={{ minWidth: 0 }}>
          <span className="fw-semibold font-size-md">{course.course?.title}</span>
          <span className="text-iron-500 font-size-xs">
            {/* With a time, the exam type is shown with it in the card below. */}
            {[course.course?.code, slot ? null : course.exam_type?.name].filter(Boolean).join(" · ")}
          </span>
        </div>
        <div className="d-flex flex-row flex-wrap align-items-center row-gap-1" style={{ columnGap: "0.5rem" }}>
          <SummaryItem
            icon={Users}
            label={tr("Participating specialties")}
            count={included.length}
            title={`View the ${included.length + excluded.length} specialties${excluded.length ? ` (${excluded.length} without a ${noun})` : ""}`}
            onClick={() => setShowSpecialties(true)}
          />
          <span aria-hidden="true" className="border-start align-self-stretch my-1" />
          {cautions.length > 0 ? (
            <DrawerTrigger drawerChildren={SchedulingCautionsDrawer} drawerData={{ course, copy }} title={tr("Scheduling cautions")} size={DRAWER_SIZE.MD}>
              <SummaryItem icon={ShieldAlert} tone="text-old-lace-700" label={tr("Scheduling cautions")} count={cautions.length} title={tr("View the scheduling cautions")} />
            </DrawerTrigger>
          ) : (
            <SummaryItem icon={ShieldCheck} label={tr("Scheduling cautions")} count={tr("None")} title={tr("Nothing needs attention")} interactive={false} />
          )}
        </div>
      </div>

      {slot ? (
        <JointSlotCard
          course={course}
          onOpen={() => setPanel("details")}
          onChangeTime={() => setPanel("find")}
          onRemove={() => remove.mutate({ examJointCourseId: course.id })}
          removing={remove.isPending}
        />
      ) : (
        <Placeholder title={tr("No time yet")} text={copy.noTime}>
          <div className="pt-1">
            <FindTimeButton course={course} label={tr("Find a time")} />
          </div>
        </Placeholder>
      )}

      <Drawer isOpen={panel === "details"} onClose={() => setPanel(null)} placement="right" title={tr("{{category}} details", { category: copy.category })} size={DRAWER_SIZE.MD}>
        {panel === "details" && (
          <JointExamDetailsDrawer
            handleClose={() => setPanel(null)}
            drawerData={{
              course,
              removing: remove.isPending,
              onChangeTime: () => setPanel("find"),
              onRemove: (close) => remove.mutate({ examJointCourseId: course.id }, { onSuccess: close }),
            }}
          />
        )}
      </Drawer>
      <Drawer isOpen={panel === "find"} onClose={() => setPanel(null)} placement="right" showHeader={false} closeOnOutsideClick={false} size={DRAWER_SIZE.LG}>
        {panel === "find" && <GenerateJointExamTimeDrawer drawerData={{ course }} handleClose={() => setPanel(null)} />}
      </Drawer>

      <CustomModal show={showSpecialties} handleClose={() => setShowSpecialties(false)} size={MODAL_SIZE.MD}>
        <LinkedSpecialtiesDialog course={course} title={tr("Participating specialties")} handleClose={() => setShowSpecialties(false)} />
      </CustomModal>
    </section>
  );
}

export default ExamJointCourseWorkspace;
