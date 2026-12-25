import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import Button from "../../../../../components/Buttons/Button";
import { DayList, Note, Section, Stats, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import ToastSuccess from "../../../../../components/Toast/ToastSuccess";
import { setCourseFrequencyEnabled } from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import CourseFrequencyRow from "./CourseFrequencyRow";
import { FrequencyLegend } from "./FrequencyCells";
import { formatPeriods, isValidFrequency, maxFor, useCourseFrequency } from "./courseFrequency";
import T, { tr } from "../../../../../i18n/T";

function FrequencyReviewStep({ handleClose, previousStep, goToStep }) {
  const dispatch = useDispatch();
  const { limits, courses, dayPeriods } = useCourseFrequency();
  const exceptions = limits.course_exceptions ?? [];
  const valid = isValidFrequency(limits.max_frequency) && exceptions.every((item) => isValidFrequency(item.max_frequency));

  // Every course of the semester, then exceptions for courses no longer listed.
  const listed = new Set(courses.map((course) => String(course.id)));
  const rows = [
    ...courses.map((course) => ({ id: course.id, title: course.course_title, ...maxFor(limits, course.id) })),
    ...exceptions
      .filter((item) => !listed.has(String(item.course_id)))
      .map((item) => ({ id: item.course_id, title: item.course_title ?? tr("Course"), max: item.max_frequency, isCustom: true })),
  ];

  const save = () => {
    dispatch(setCourseFrequencyEnabled(true));
    handleClose();
    toast.custom(
      <ToastSuccess title={tr("Configuration Successful")} description={tr("Course daily frequency will be applied the next time you generate.")} />,
    );
  };

  const turnOff = () => {
    dispatch(setCourseFrequencyEnabled(false));
    handleClose();
  };

  return (
    <WizardStep
      title={tr("Review course daily frequency")}
      description={tr("Every course with the most periods it can get in a day.")}
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={save}
          nextLabel={tr("Save frequency")}
          nextIcon="lucide:check"
          nextDisabled={!valid}
          hint={tr("Every maximum needs at least 1 period")}
        />
      }
    >
      <Section>
        <Stats
          items={[
            { label: tr("Default maximum"), value: isValidFrequency(limits.max_frequency) ? formatPeriods(limits.max_frequency) : "—" },
            { label: tr("Own maximum"), value: exceptions.length },
            { label: tr("Longest day"), value: dayPeriods !== null ? formatPeriods(dayPeriods) : "—" },
          ]}
        />
      </Section>

      <Section
        label={tr("Courses")}
        action={
          <Button variant="link" icon="lucide:pencil" onClick={() => goToStep("FREQUENCY_COURSES")}>
            <T>Edit courses</T>
          </Button>
        }
      >
        {rows.length > 0 ? (
          <>
            <DayList>
              {rows.map((row) => (
                <CourseFrequencyRow key={row.id} title={row.title} max={row.max} dayPeriods={dayPeriods} isCustom={row.isCustom} />
              ))}
            </DayList>
            <div className="pt-2">
              <FrequencyLegend />
            </div>
          </>
        ) : (
          <Note>Every course of this semester gets up to {formatPeriods(limits.max_frequency)} a day.</Note>
        )}
      </Section>

      {limits.enabled && (
        <Section>
          <Button variant="ghost" size="sm" icon="lucide:power" onClick={turnOff}>
            <T>Stop limiting course frequency</T>
          </Button>
        </Section>
      )}
    </WizardStep>
  );
}

export default FrequencyReviewStep;
