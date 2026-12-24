import { Badge, BADGE_VARIANT } from "@/components/Renderer/badges";
import { Icon } from "@iconify/react";
import { ArrowUpRight, CalendarClock, Clock, Lock, Users } from "lucide-react";
import { useState } from "react";
import CustomModal from "../../components/Modals/Modal";
import { Fact, Section as DetailSection } from "../../components/Details/DetailParts";
import { MODAL_SIZE } from "@/constants/ui";
import { useNavigate } from "react-router-dom";
import { EmptyState, Stats, WizardFooter, WizardStep } from "../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { formatExamDate, SetupNotice, useJointCourseReadiness } from "./fields";
import { useTimetableKind } from "../TimetableKindContext";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
import { formatDuration } from "../../utils/semesterTimetable/timeUtils";
/**
 * Read-only view of the exam's joint courses. Their times are set on the Joint
 * Course Timetable page; this timetable places them there, and generation waits
 * until every one has a time.
 */
function JointCoursesPanel({ handleClose, constraint }) {
  const kind = useTimetableKind();
  const navigate = useNavigate();
  const readiness = useJointCourseReadiness();
  const { exam, setup, joint, scheduled, unscheduled, isLoading, error } = readiness;
  const own = setup?.exam?.specialty_name ?? null;
  const [viewing, setViewing] = useState(null);

  const openJointTimetable = () => {
    handleClose();
    if (kind.joint.path) navigate(kind.joint.path);
  };

  const body = () => {
    if (!exam || error) return <SetupNotice {...readiness} />;
    if (isLoading) {
      return (
        <div className="d-flex flex-column gap-2">
          {[...Array(3)].map((_, index) => (
            <div key={index} className="ctl-skeleton" style={{ height: "4rem" }} />
          ))}
        </div>
      );
    }
    if (joint.length === 0) {
      return <EmptyState icon="lucide:users" title={kind.joint.emptyTitle} text={kind.joint.emptyText} />;
    }

    return (
      <div className="d-flex flex-column gap-4">
        <Stats
          items={[
            { label: tr("Joint"), value: joint.length },
            { label: tr("Time set"), value: scheduled.length },
            { label: tr("Waiting"), value: unscheduled.length },
          ]}
        />

        {unscheduled.length > 0 && <ConfigureFallback courses={unscheduled} own={own} onConfigure={openJointTimetable} onOpen={setViewing} />}

        {scheduled.length > 0 && <Schedules courses={scheduled} own={own} onOpen={setViewing} />}
      </div>
    );
  };

  return (
    <div className="cw" role="document">
      <header className="cw-header font-size-sm p-2">
        <div className="cw-header__top">
          <div className="cw-header__titles">
            <div className="cw-eyebrow font-size-xs">
              <span>{constraint?.category ?? tr("Courses")}</span>
              <span className="cw-eyebrow__sep" aria-hidden="true" />
              <span className="cw-type d-inline-flex align-items-center gap-1">
                <Lock size={11} /> <T>Read only</T>
              </span>
            </div>
            <h2 className="cw-title font-size-sm fw-medium">{constraint?.name ?? kind.joint.rowLabel}</h2>
          </div>
          <Button variant="ghost" onClick={handleClose} aria-label={tr("Close")}>
            <Icon icon="lucide:x" width={18} height={18} />
          </Button>
        </div>
      </header>

      <WizardStep
        title={kind.joint.title}
        description={tr("Sat once by every specialty that takes it, at the time set on the {{page}} page.", { page: kind.joint.pageName })}
        // While times are missing, the fallback carries the call to configure them.
        footer={
          unscheduled.length === 0 && kind.joint.path && (
            <WizardFooter onNext={openJointTimetable} nextLabel={tr("Open {{page}}", { page: kind.joint.pageName })} nextIcon="lucide:arrow-up-right" />
          )
        }
      >
        {body()}
      </WizardStep>

      <CustomModal show={Boolean(viewing)} handleClose={() => setViewing(null)} size={MODAL_SIZE.MD} centered>
        {viewing && (
          <JointExamDetails
            course={viewing}
            own={own}
            handleClose={() => setViewing(null)}
            onOpenPage={kind.joint.path ? () => { setViewing(null); openJointTimetable(); } : null}
          />
        )}
      </CustomModal>
    </div>
  );
}

const card = { backgroundColor: "var(--surface-card, #fff)" };

const minutesOf = (time) => {
  const [hours, minutes] = (time ?? "").split(":").map(Number);
  return Number.isFinite(hours) && Number.isFinite(minutes) ? hours * 60 + minutes : null;
};

/** The other specialties sitting the exam; this one is left out when it can be told apart. */
const sharedWith = (course, own) => (course.joint?.specialties ?? []).filter((name) => name !== own);

/**
 * One joint exam, in the workspace's exam card style: the course, who it is
 * shared with, and its fixed time (or that it has none yet). Every card here
 * is joint, so the workspace's joint badge is left out.
 */
const lengthOf = (slot) =>
  slot && minutesOf(slot.end_time) !== null && minutesOf(slot.start_time) !== null ? minutesOf(slot.end_time) - minutesOf(slot.start_time) : null;

function JointExamCard({ course, own, onOpen }) {
  const slot = course.joint?.slot;
  const others = sharedWith(course, own);
  const length = lengthOf(slot);

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={tr("{{course}}: details", { course: course.course_title })}
      onClick={() => onOpen(course)}
      onKeyDown={(event) => {
        if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onOpen(course);
        }
      }}
      className="card font-size-sm p-2 d-flex flex-column gap-2 shadow-sm border pointer-cursor hover-bg-iron-50"
      style={{ width: "calc(50% - 0.25rem)", minWidth: 0, overflow: "hidden", borderRadius: "0.85rem" }}
    >
      <div className="d-flex flex-column gap-1">
        <span
          className="fw-semibold text-break"
          title={course.course_title}
          style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", minWidth: 0 }}
        >
          {course.course_title}
        </span>
        {course.course_code && <span className="text-iron-500">{course.course_code}</span>}
      </div>

      <span className="d-flex align-items-center gap-1 text-iron-500" style={{ minWidth: 0 }} title={others.join(", ") || undefined}>
        <Users size={14} className="flex-shrink-0" />
        <span className="text-truncate">
          {others.length ? tr("Shared with {{names}}", { names: others.join(", ") }) : tr("Shared with other specialties")}
        </span>
      </span>

      <div className="d-flex align-items-center justify-content-between gap-1 mt-auto">
        {slot ? (
          <>
            <span className="d-flex align-items-center gap-1">
              <Clock size={14} />
              <span className="fw-semibold tabular-nums">{slot.start_time} – {slot.end_time}</span>
            </span>
            {length > 0 && <span className="font-size-xs text-iron-500">{formatDuration(length)}</span>}
          </>
        ) : (
          <Badge variant={BADGE_VARIANT.WARNING} showIcon={false} className="text-nowrap"><T>No time yet</T></Badge>
        )}
      </div>
    </div>
  );
}

const Cards = ({ courses, own, onOpen }) => (
  <div className="d-flex flex-wrap gap-2">
    {courses.map((course) => <JointExamCard key={course.course_id} course={course} own={own} onOpen={onOpen} />)}
  </div>
);

/**
 * A joint exam's details, in a dialog over the drawer: the course, its fixed
 * time, and every specialty sitting it. Its time can only change on the joint
 * course timetable page, which the footer opens.
 */
function JointExamDetails({ course, own, handleClose, onOpenPage }) {
  const kind = useTimetableKind();
  const slot = course.joint?.slot;
  const length = lengthOf(slot);
  const specialties = course.joint?.specialties ?? [];

  return (
    <div className="d-flex flex-column font-size-sm">
      <div className="d-flex align-items-start gap-2 p-2 border-bottom">
        <div className="d-flex flex-column gap-1 flex-grow-1" style={{ minWidth: 0 }}>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            {course.course_code && (
              <span className="rounded-pill border px-2 font-size-xs fw-semibold text-iron-500 tabular-nums">{course.course_code}</span>
            )}
            <Badge variant="primary" showIcon={false}>
              <span className="d-inline-flex align-items-center gap-1">
                <Users size={11} /> {tr("Joint {{noun}}", { noun: kind.noun })}
              </span>
            </Badge>
          </div>
          <span className="fs-6 fw-semibold text-break lh-sm">{course.course_title}</span>
        </div>
        <Button variant="ghost" onClick={handleClose} aria-label={tr("Close")}>
          <Icon icon="lucide:x" width={18} height={18} />
        </Button>
      </div>

      <div className="d-flex flex-column gap-3 p-2">
        <section className="border rounded-3 d-flex flex-row overflow-hidden" style={card}>
          <Fact label={tr("Date")} value={slot ? formatExamDate(slot.date, "EEE d MMM yyyy") : tr("Not set")} />
          <Fact label={tr("Time")} value={slot ? `${slot.start_time} – ${slot.end_time}` : tr("Not set")} />
          <Fact label={tr("Length")} value={length > 0 ? formatDuration(length) : null} last />
        </section>

        {!slot && (
          <div className="d-flex align-items-center gap-2 rounded-3 p-2 bg-warning-subtle text-warning-emphasis">
            <CalendarClock size={16} className="flex-shrink-0" />
            <span>{tr("No time yet, so this {{noun}} timetable can't be generated.", { noun: kind.noun })}</span>
          </div>
        )}

        <DetailSection title={specialties.length === 1 ? tr("Sat by 1 specialty") : tr("Sat by {{count}} specialties", { count: specialties.length || tr("several") })}>
          {specialties.length > 0 && (
            <ul className="list-unstyled m-0 rounded-3 border d-flex flex-column scrollbar-sm overflow-auto" style={{ ...card, maxHeight: "15rem" }}>
              {specialties.map((name, index) => (
                <li key={name} className={`d-flex align-items-center justify-content-between gap-2 px-2 py-2 ${index ? "border-top" : ""}`} style={{ minWidth: 0 }}>
                  <span className="text-truncate" title={name}>{name}</span>
                  {name === own && (
                    <span className="rounded-pill px-2 font-size-xs text-nowrap primary-background-50 color-primary flex-shrink-0">
                      {tr("This {{noun}}", { noun: kind.noun })}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </DetailSection>
      </div>

      <div className="d-flex align-items-center gap-2 border-top p-2">
        <span className="d-inline-flex align-items-center gap-1 font-size-xs text-iron-500 flex-grow-1">
          <Lock size={11} /> {kind.joint.fixedBy}
        </span>
        {onOpenPage && (
          <Button size="sm" onClick={onOpenPage}>
            <span>{slot ? tr("Change time") : tr("Set time")}</span>
            <ArrowUpRight size={14} />
          </Button>
        )}
      </div>
    </div>
  );
}

/** Shown while joint courses have no time: generation is blocked until they do. */
function ConfigureFallback({ courses, own, onConfigure, onOpen }) {
  const kind = useTimetableKind();
  return (
    <section className="d-flex flex-column gap-2">
      <div className="d-flex align-items-center gap-2 rounded-3 p-2 bg-warning-subtle text-warning-emphasis">
        <CalendarClock size={16} className="flex-shrink-0" />
        <span className="flex-grow-1 font-size-sm">
          <span className="fw-semibold">
            {courses.length === 1 ? tr("1 still needs a time.") : tr("{{count}} still need a time.", { count: courses.length })}
          </span>{" "}
          {tr("Generation waits for them.")}
        </span>
        {kind.joint.path && (
          <Button size="sm" className="flex-shrink-0" onClick={onConfigure}>
            <span><T>Set times</T></span>
            <ArrowUpRight size={14} />
          </Button>
        )}
      </div>
      <Cards courses={courses} own={own} onOpen={onOpen} />
    </section>
  );
}

/** The fixed joint exam times, grouped by date in time order. */
function Schedules({ courses, own, onOpen }) {
  const kind = useTimetableKind();
  const dates = [...new Set(courses.map((course) => course.joint.slot.date))];
  return (
    <section className="d-flex flex-column gap-3">
      <div className="d-flex align-items-center justify-content-between gap-2">
        <span className="cw-section__label"><T>Fixed exam times</T></span>
        <span className="font-size-xs text-iron-500 d-inline-flex align-items-center gap-1">
          <Lock size={11} /> {kind.joint.fixedBy}
        </span>
      </div>
      {dates.map((date) => (
        <div key={date} className="d-flex flex-column gap-2">
          <span className="font-size-xs fw-semibold text-iron-500 text-uppercase" style={{ letterSpacing: "0.04em" }}>
            {formatExamDate(date, "EEEE d MMMM")}
          </span>
          <Cards courses={courses.filter((course) => course.joint.slot.date === date)} own={own} onOpen={onOpen} />
        </div>
      ))}
    </section>
  );
}

export default JointCoursesPanel;
