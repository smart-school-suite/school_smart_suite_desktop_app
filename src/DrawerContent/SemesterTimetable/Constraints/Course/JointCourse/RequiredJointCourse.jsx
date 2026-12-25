import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import "../../../../../styles/constraintWizard.css";
import Button from "../../../../../components/Buttons/Button";
import { Badge, BADGE_VARIANT } from "../../../../../components/Renderer/badges";
import {
  DayList,
  DayRow,
  EmptyState,
  Note,
  Panel,
  Section,
  Stats,
  TimeSpan,
  WizardStep,
} from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { useSemesterJointCourses } from "../../../../../hooks/semesterTimetable/useSemesterJointCourses";
import {
  setJointCourseTerm,
  setSelectedJointCourse,
} from "../../../../../Slices/jointCourse/jointCourseTimetableSlice";
import T, { tr } from "../../../../../i18n/T";

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

/**
 * Required joint courses (read only). Courses shared with other specialties
 * are timetabled once, on the joint course timetable; generation places
 * their times in this timetable unchanged. A joint course without a time
 * stops generation, so this says which ones and links to where they are set.
 */
function RequiredJointCourse({ handleClose, constraint, drawerData }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { data, isLoading, error, refetch } = useSemesterJointCourses(drawerData?.id);
  const { term, summary, courses = [] } = data?.data ?? {};
  const missing = courses.filter((course) => course.status !== "configured");

  // Open the joint course timetable on this term, at the course to set.
  const openJointTimetable = (course) => {
    if (term) dispatch(setJointCourseTerm(term));
    if (course) dispatch(setSelectedJointCourse(course.id));
    handleClose?.();
    navigate("/joint-course-timetable");
  };

  return (
    <div className="cw" role="document">
      <header className="cw-header font-size-sm p-2">
        <div className="cw-header__top">
          <div className="cw-header__titles">
            <h2 className="cw-title">{constraint?.name ?? tr("Required joint courses")}</h2>
          </div>
          <Button variant="ghost" size="sm" icon="lucide:x" onClick={handleClose} aria-label={tr("Close")} />
        </div>
      </header>

      <div className="cw-stage">
        <WizardStep
          title={tr("Joint courses in this timetable")}
          description={tr("Courses shared with other specialties are scheduled once, on the joint course timetable, so every specialty gets the same time. When you generate, those times are placed in this timetable as they are. They can't be changed here.")}
          footer={
            <>
              <div className="cw-footer__start p-2">
                <Button variant="ghost" onClick={handleClose}>
                  <T>Close</T>
                </Button>
              </div>
              <div className="cw-footer__end p-2">
                {courses.length > 0 && (
                  <Button
                    variant={missing.length ? "primary" : "secondary"}
                    onClick={() => openJointTimetable(missing[0])}
                  >
                    {missing.length ? tr("Set the missing times") : tr("Open joint course timetable")}
                  </Button>
                )}
              </div>
            </>
          }
        >
          {isLoading ? (
            <Section label={tr("Joint courses")}>
              {[...Array(3)].map((_, index) => (
                <div key={index} className="ctl-skeleton" style={{ height: "4rem", margin: "0 0 0.5rem" }} />
              ))}
            </Section>
          ) : error ? (
            <EmptyState
              icon="lucide:cloud-off"
              title={tr("Could not load the joint courses")}
              text={tr("Check your connection and try again.")}
              action={
                <Button variant="secondary" onClick={() => refetch()}>
                  <T>Try again</T>
                </Button>
              }
            />
          ) : courses.length === 0 ? (
            <EmptyState
              icon="lucide:link-2-off"
              title={tr("No joint courses")}
              text={tr("None of this semester's courses are shared with another specialty, so the timetable is generated from this specialty's own courses only.")}
            />
          ) : (
            <>
              <div className="mb-3">
              {missing.length > 0 ? (
                <Note icon="lucide:triangle-alert">
                  <span className="fw-semibold">
                    {plural(missing.length, "joint course")} {missing.length === 1 ? "has" : "have"} no time yet.
                  </span>{" "}
                  Generation stops until every joint course has its time. Set{" "}
                  {missing.length === 1 ? "it" : "them"} on the joint course timetable
                  {term?.label ? ` for ${term.label}` : ""}, then generate this timetable.
                </Note>
              ) : (
                <Note icon="lucide:circle-check">
                  <T>Every joint course has its time. They will be included when you generate.</T>
                </Note>
              )}
              </div>

              <Section label={tr("Summary")}>
                <Stats
                  items={[
                    { label: tr("Joint courses"), value: summary?.course_count ?? courses.length },
                    { label: tr("With a time"), value: summary?.configured_count ?? courses.length - missing.length },
                    { label: tr("Need a time"), value: summary?.not_configured_count ?? missing.length },
                  ]}
                />
              </Section>

              <Section label={tr("Joint courses")}>
                <div className="d-flex flex-column gap-2">
                  {courses.map((course) => (
                    <JointCourseCard
                      key={course.id}
                      course={course}
                      onSetTime={() => openJointTimetable(course)}
                    />
                  ))}
                </div>
              </Section>
            </>
          )}
        </WizardStep>
      </div>
    </div>
  );
}

function JointCourseCard({ course, onSetTime }) {
  const configured = course.status === "configured";
  const sharedWith = course.shared_with ?? [];

  return (
    <Panel className="p-2">
      <div className="d-flex flex-row align-items-start justify-content-between gap-2">
        <div className="d-flex flex-column gap-1" style={{ minWidth: 0 }}>
          <span className="fw-semibold text-truncate">
            {course.course?.title}
            {course.course?.code && (
              <span className="text-iron-500 fw-normal"> · {course.course.code}</span>
            )}
          </span>
          <span className="font-size-xs text-iron-500">
            {sharedWith.length
              ? tr("Shared with {{value}}", { value: sharedWith.map((specialty) => specialty.label).join(", ") })
              : tr("Shared with other specialties")}
          </span>
        </div>
        {configured ? (
          <Badge variant={BADGE_VARIANT.SUCCESS} icon="lucide:lock">
            {plural(course.slot_count, "period")} a week
          </Badge>
        ) : (
          <Badge variant={BADGE_VARIANT.WARNING} icon="lucide:circle-alert">
            <T>No time yet</T>
          </Badge>
        )}
      </div>

      {configured ? (
        <div className="mt-2">
          <DayList>
            {course.slots.map((slot) => (
              <DayRow
                key={slot.id}
                day={slot.day}
                badge={
                  <span className="font-size-xs text-iron-500 text-truncate">
                    {[slot.teacher?.name, slot.hall?.name].filter(Boolean).join(" · ")}
                  </span>
                }
              >
                <TimeSpan start={slot.start_time} end={slot.end_time} />
              </DayRow>
            ))}
          </DayList>
        </div>
      ) : (
        <div className="mt-2 d-flex flex-row align-items-center justify-content-between gap-2 font-size-xs text-iron-500">
          <span><T>This course can't be placed until its time is set on the joint course timetable.</T></span>
          <Button variant="secondary" size="sm" onClick={onSetTime}>
            <T>Set time</T>
          </Button>
        </div>
      )}
    </Panel>
  );
}

export default RequiredJointCourse;
