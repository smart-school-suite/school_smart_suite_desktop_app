import { Badge, BADGE_VARIANT } from "@/components/Renderer/badges";
import { Icon } from "@iconify/react";
import { ArrowUpRight, CalendarClock, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { EmptyState, Section, Stats, WizardFooter, WizardStep } from "../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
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
  const { exam, joint, scheduled, unscheduled, isLoading, error } = readiness;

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
            { label: kind.joint.rowLabel, value: joint.length },
            { label: tr("Time set"), value: scheduled.length },
            { label: tr("Still need a time"), value: unscheduled.length },
          ]}
        />

        {unscheduled.length > 0 && <ConfigureFallback courses={unscheduled} allMissing={scheduled.length === 0} onConfigure={openJointTimetable} />}

        {scheduled.length > 0 && <Schedules courses={scheduled} />}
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
        description={kind.joint.description}
        // While times are missing, the fallback carries the call to configure them.
        footer={
          unscheduled.length === 0 && kind.joint.path && (
            <WizardFooter onNext={openJointTimetable} nextLabel={tr("Open {{page}}", { page: kind.joint.pageName })} nextIcon="lucide:arrow-up-right" />
          )
        }
      >
        {body()}
      </WizardStep>
    </div>
  );
}

const card = { backgroundColor: "var(--surface-card, #fff)" };

/** Shown while joint courses have no time: generation is blocked until they do. */
function ConfigureFallback({ courses, allMissing, onConfigure }) {
  const kind = useTimetableKind();
  return (
    <section className="rounded-3 border d-flex flex-column" style={{ ...card, borderColor: "var(--bs-warning-border-subtle)" }}>
      <div className="d-flex align-items-start gap-2 p-2">
        <span className="d-grid place-items-center rounded-3 flex-shrink-0 bg-warning-subtle text-warning-emphasis" style={{ width: "2.25rem", height: "2.25rem" }}>
          <CalendarClock size={16} />
        </span>
        <div className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
          <span className="fw-semibold">
            {allMissing
              ? tr("Set the joint course exam times first")
              : courses.length === 1
                ? tr("1 joint course still needs a time")
                : tr("{{count}} joint courses still need a time", { count: courses.length })}
          </span>
          <span className="font-size-xs text-iron-500">
            {tr("This {{noun}} timetable can't be generated until every joint course has its time. Set it on the {{page}} page, then come back and generate.", {
              noun: kind.noun,
              page: kind.joint.pageName,
            })}
          </span>
        </div>
      </div>
      <ul className="list-unstyled m-0 border-top">
        {courses.map((course, row) => (
          <li key={course.course_id} className={`d-flex align-items-center gap-2 px-2 py-2 ${row ? "border-top" : ""}`}>
            <span className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
              <span className="fw-medium text-truncate" title={course.course_title}>{course.course_title}</span>
              {course.course_code && <span className="font-size-xs text-iron-500">{course.course_code}</span>}
            </span>
            <Badge variant={BADGE_VARIANT.WARNING} showIcon={false} className="text-nowrap"><T>No time yet</T></Badge>
          </li>
        ))}
      </ul>
      {kind.joint.path && (
        <div className="border-top p-2 d-flex">
          <Button className="ms-auto" onClick={onConfigure}>
            <span>{tr("Open {{page}}", { page: kind.joint.pageName })}</span>
            <ArrowUpRight size={16} />
          </Button>
        </div>
      )}
    </section>
  );
}

const minutesOf = (time) => {
  const [hours, minutes] = (time ?? "").split(":").map(Number);
  return Number.isFinite(hours) && Number.isFinite(minutes) ? hours * 60 + minutes : null;
};

/** The joint exam times as an agenda: one block per date, one row per exam, in time order. */
function Schedules({ courses }) {
  const kind = useTimetableKind();
  const dates = [...new Set(courses.map((course) => course.joint.slot.date))];
  return (
    <Section
      label={tr("Fixed exam times")}
      hint={
        <span className="d-inline-flex align-items-center gap-1">
          <Lock size={11} /> {kind.joint.fixedBy}
        </span>
      }
    >
      <div className="d-flex flex-column gap-2">
        {dates.map((date) => {
          const onDate = courses.filter((course) => course.joint.slot.date === date);
          return (
            <section key={date} className="rounded-3 border d-flex" style={card}>
              <div className="d-flex flex-column align-items-center justify-content-center px-2 py-2 border-end flex-shrink-0" style={{ width: "4.25rem" }}>
                <span className="font-size-xs text-uppercase fw-medium text-iron-500" style={{ letterSpacing: "0.04em" }}>{formatExamDate(date, "EEE")}</span>
                <span className="fs-5 fw-semibold lh-1 tabular-nums">{formatExamDate(date, "d")}</span>
                <span className="font-size-xs text-iron-500">{formatExamDate(date, "MMM")}</span>
              </div>
              <ul className="list-unstyled m-0 flex-grow-1 d-flex flex-column" style={{ minWidth: 0 }}>
                {onDate.map((course, row) => {
                  const { start_time: start, end_time: end } = course.joint.slot;
                  const length = minutesOf(end) !== null && minutesOf(start) !== null ? minutesOf(end) - minutesOf(start) : null;
                  return (
                    <li key={course.course_id} className={`d-flex align-items-center gap-2 px-2 py-2 ${row ? "border-top" : ""}`}>
                      <span className="d-flex flex-column flex-shrink-0 tabular-nums" style={{ width: "6.5rem" }}>
                        <span className="fw-semibold">{start} – {end}</span>
                        {length > 0 && <span className="font-size-xs text-iron-500">{formatDuration(length)}</span>}
                      </span>
                      <span className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
                        <span className="fw-medium text-truncate" title={course.course_title}>{course.course_title}</span>
                        {course.course_code && <span className="font-size-xs text-iron-500">{course.course_code}</span>}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </Section>
  );
}

export default JointCoursesPanel;
