import { useDispatch } from "react-redux";
import { Note, Section, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { setCourseFrequencyMax } from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import LimitInput from "../../Schedule/DailyClassLimit/LimitInput";
import FrequencyCells from "./FrequencyCells";
import { isValidFrequency, MAX_FREQUENCY, useCourseFrequency } from "./courseFrequency";
import { tr } from "../../../../../i18n/T";

function FrequencyDefaultStep({ nextStep, previousStep }) {
  const dispatch = useDispatch();
  const { limits, courses, dayPeriods } = useCourseFrequency();
  const max = limits.max_frequency;
  // With few courses, a low maximum leaves periods nobody can fill.
  const fillable = isValidFrequency(max) && courses.length > 0 ? max * courses.length : null;

  return (
    <WizardStep
      title={tr("Most periods a day")}
      description={tr("For every course of this timetable.")}
      footer={
        <WizardFooter onBack={previousStep} onNext={nextStep} nextDisabled={!isValidFrequency(max)} hint={tr("Set the maximum")} />
      }
    >
      <Section>
        <LimitInput
          label={tr("Daily limit")}
          scope={tr("For all courses")}
          unit="periods a day"
          value={max}
          min={1}
          max={MAX_FREQUENCY}
          onChange={(value) => dispatch(setCourseFrequencyMax(value))}
        >
          {isValidFrequency(max) && (
            <div className="d-flex justify-content-center">
              <FrequencyCells max={max} periods={dayPeriods} />
            </div>
          )}
        </LimitInput>
      </Section>

      {fillable !== null && dayPeriods !== null && fillable < dayPeriods && (
        <Section>
          <Note icon="lucide:triangle-alert">
            {courses.length} {courses.length === 1 ? "course" : "courses"} at {max} a day fill at most {fillable} of the{" "}
            {dayPeriods} periods of your longest day. The rest stay free.
          </Note>
        </Section>
      )}
    </WizardStep>
  );
}

export default FrequencyDefaultStep;
