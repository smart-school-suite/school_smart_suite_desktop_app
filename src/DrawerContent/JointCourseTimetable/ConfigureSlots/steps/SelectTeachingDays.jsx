import { Icon } from "@iconify/react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Note, Section, WizardFooter, WizardStep } from "../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { useJointCourseDraft } from "../../../../hooks/jointCourseTimetable/useJointCourseDraft";
import {
  discardSlotDraft,
  dismissDraftNotice,
  toggleTeachingDay,
} from "../../../../Slices/jointCourse/jointCourseTimetableSlice";
import { dayLabel, sortDays } from "../../../../utils/semesterTimetable/timeUtils";
import TeachingDaySelector from "../components/TeachingDaySelector";
import Button from "../../../../components/Buttons/Button";
import T, { tr } from "../../../../i18n/T";
const COURSE_ASSIGNMENT_PATH = "/teacher-course";

function SelectTeachingDays({ nextStep, handleClose, drawerData }) {
  const dispatch = useDispatch();
  const course = drawerData.course;
  const { courseId, draft, days, counts, teachers } = useJointCourseDraft(course);
  const hasLecturer = teachers.length > 0;

  return (
    <WizardStep
      title={tr("Which days does this course hold?")}
      description={tr("Pick every day the joint course meets. Next you'll say how many slots each day needs, then set their times and halls.")}
      footer={
        <WizardFooter
          onNext={nextStep}
          nextLabel={tr("Set slots per day")}
          nextDisabled={!hasLecturer || days.length === 0}
          hint={hasLecturer ? tr("Select at least one day") : tr("Assign a lecturer first")}
        />
      }
    >
      {!hasLecturer && (
        <LecturerRequired
          title={course.course?.title}
          onAssign={handleClose}
        />
      )}

      {hasLecturer && draft?.restored && (
        <div className="mb-3">
          <Note icon="lucide:history">
            <div className="d-flex flex-row align-items-center justify-content-between gap-2">
              <span><T>We kept the changes you hadn't saved last time.</T></span>
              <span className="d-flex flex-row gap-2">
                <Button variant="ghost" size="sm" onClick={() => dispatch(discardSlotDraft({ course }))}>
                  <T>Start over</T>
                </Button>
                <Button variant="link" onClick={() => dispatch(dismissDraftNotice(courseId))}>
                  <T>Keep</T>
                </Button>
              </span>
            </div>
          </Note>
        </div>
      )}

      <Section
        label={tr("Teaching days")}
        hint={
          days.length
            ? `${days.length} day${days.length === 1 ? "" : "s"}: ${sortDays(days).map(dayLabel).join(", ")}`
            : tr("No day selected yet")
        }
      >
        <TeachingDaySelector
          selected={days}
          counts={counts}
          disabled={!hasLecturer}
          onToggle={(day) => dispatch(toggleTeachingDay({ courseId, day }))}
        />
        {hasLecturer && days.length === 0 && (
          <p className="jcs-field-hint mt-2 mb-0">
            <T>Select at least one day to continue.</T>
          </p>
        )}
      </Section>
    </WizardStep>
  );
}

function LecturerRequired({ title, onAssign }) {
  const navigate = useNavigate();
  return (
    <div className="jcs-alert jcs-alert--warn mb-3" role="alert">
      <Icon icon="lucide:user-round-x" width={18} height={18} className="jcs-alert__icon" />
      <div className="d-flex flex-column gap-1">
        <span className="fw-semibold"><T>A lecturer must be assigned first</T></span>
        <span>
          {title ?? tr("This course")} has no lecturer yet. Times are checked against the
          lecturer's other classes, so assign one through course assignment, then come back
          to set the times.
        </span>
        <Button
          variant="link"
          onClick={() => {
            onAssign();
            navigate(COURSE_ASSIGNMENT_PATH);
          }}
        >
          <span><T>Go to course assignment</T></span>
          <Icon icon="lucide:arrow-up-right" width={15} height={15} />
        </Button>
      </div>
    </div>
  );
}

export default SelectTeachingDays;
