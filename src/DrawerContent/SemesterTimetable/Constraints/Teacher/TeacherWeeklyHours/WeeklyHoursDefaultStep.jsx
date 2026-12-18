import { useDispatch } from "react-redux";
import { Note, Section, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { setTeacherWeeklyMaxHours } from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import ClassCountInput from "../../Schedule/DailyClassLimit/ClassCountInput";
import { formatHours, isValidHours, MAX_WEEKLY_HOURS, teachersAtLimit, useWeeklyHours } from "./weeklyHours";

function WeeklyHoursDefaultStep({ nextStep, previousStep }) {
  const dispatch = useDispatch();
  const { hours, teachers, weekHours } = useWeeklyHours();
  const max = hours.max_hours;
  // Only teachers using the default are counted here; the next step handles the others.
  const usedUp = teachersAtLimit(teachers, { ...hours, teacher_exceptions: [] });

  return (
    <WizardStep
      title="Maximum hours a week"
      description="For every teacher of this timetable."
      footer={
        <WizardFooter onBack={previousStep} onNext={nextStep} nextDisabled={!isValidHours(max)} hint="Set the maximum" />
      }
    >
      <Section>
        <div className="cw-panel d-flex flex-row flex-wrap gap-4">
          <ClassCountInput
            label="Maximum"
            unit="hours a week"
            value={max}
            min={1}
            max={MAX_WEEKLY_HOURS}
            onChange={(value) => dispatch(setTeacherWeeklyMaxHours(value))}
          />
        </div>
      </Section>

      <Section>
        <div className="d-flex flex-column gap-2">
          {weekHours !== null && (
            <Note icon="lucide:calendar-clock">
              Your school week holds about {formatHours(weekHours)} of teaching.
            </Note>
          )}
          {isValidHours(max) && usedUp.length > 0 && (
            <Note icon="lucide:triangle-alert">
              {usedUp.length === 1 ? `${usedUp[0].name} already teaches` : `${usedUp.length} teachers already teach`}{" "}
              {formatHours(max)} or more elsewhere, so no hours are left for them here.
              Give them their own maximum in the next step.
            </Note>
          )}
        </div>
      </Section>
    </WizardStep>
  );
}

export default WeeklyHoursDefaultStep;
