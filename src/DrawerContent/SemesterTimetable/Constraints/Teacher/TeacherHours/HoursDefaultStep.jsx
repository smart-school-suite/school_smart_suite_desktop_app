import { useDispatch } from "react-redux";
import { Note, Section, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { setTeacherHoursMax } from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import LimitInput from "../../Schedule/DailyClassLimit/LimitInput";
import { formatHours, isValidHours, teachersAtLimit, useTeacherHours } from "./teacherHours";
import { tr } from "../../../../../i18n/T";

export function HoursDefaultStep({ config, nextStep, previousStep }) {
  const dispatch = useDispatch();
  const { hours, teachers, capacity } = useTeacherHours(config);
  const max = hours.max_hours;
  // Only teachers using the default are counted here; the next step handles the others.
  const usedUp = teachersAtLimit(teachers, { ...hours, teacher_exceptions: [] });
  const isDaily = config.key === "teacher_daily_hours";

  return (
    <WizardStep
      title={tr("Maximum hours {{per}}", { per: config.per })}
      description={tr("For every teacher of this timetable.")}
      footer={
        <WizardFooter onBack={previousStep} onNext={nextStep} nextDisabled={!isValidHours(max)} hint={tr("Set the maximum")} />
      }
    >
      <Section>
        <LimitInput
          label={isDaily ? tr("Daily limit") : tr("Weekly limit")}
          scope={tr("For all teachers")}
          unit={`hours ${config.per}`}
          value={max}
          min={1}
          max={config.upTo}
          onChange={(value) => dispatch(setTeacherHoursMax({ constraint: config.key, value }))}
        />
      </Section>

      <Section>
        <div className="d-flex flex-column gap-2">
          {capacity !== null && (
            <Note icon="lucide:calendar-clock">
              {isDaily
                ? tr("Your longest school day holds about {{formatHours}} of teaching.", { formatHours: formatHours(capacity) })
                : tr("Your school week holds about {{formatHours}} of teaching.", { formatHours: formatHours(capacity) })}
            </Note>
          )}
          {isValidHours(max) && usedUp.length > 0 && (
            <Note icon="lucide:triangle-alert">
              {usedUp.length === 1 ? tr("{{name}} already teaches", { name: usedUp[0].name }) : tr("{{usedUpCount}} teachers already teach", { usedUpCount: usedUp.length })}{" "}
              {formatHours(max)} or more elsewhere{isDaily ? " on a school day" : ""}, so no hours are left for them
              {isDaily ? " that day" : " here"}. Give them their own maximum in the next step.
            </Note>
          )}
        </div>
      </Section>
    </WizardStep>
  );
}

export default HoursDefaultStep;
