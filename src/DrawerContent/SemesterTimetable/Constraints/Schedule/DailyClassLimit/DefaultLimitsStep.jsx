import { useDispatch } from "react-redux";
import { Note, Section, Stats, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { setDailyClassLimits } from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import ClassCountInput from "./ClassCountInput";
import { isValidLimit, useSchoolDays } from "./dailyClassLimits";

function DefaultLimitsStep({ nextStep, previousStep }) {
  const dispatch = useDispatch();
  const { days, periods, limits } = useSchoolDays();
  const counts = days.map((day) => periods[day]).filter((value) => value !== null);
  const fewestPeriods = counts.length ? Math.min(...counts) : null;
  const mostPeriods = counts.length ? Math.max(...counts) : null;
  const { min_periods: min, max_periods: max } = limits;
  const bothSet = Number.isInteger(min) && Number.isInteger(max);

  return (
    <WizardStep
      title="Default limits"
      description="The fewest and the most classes on a normal school day. Days you set differently in the next step keep their own."
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={nextStep}
          nextDisabled={!isValidLimit(limits)}
          hint={bothSet ? "The fewest can't be more than the most" : "Set both limits"}
        />
      }
    >
      <Section label="Classes per day">
        <div className="cw-panel d-flex flex-row flex-wrap gap-4">
          <ClassCountInput
            label="Fewest classes"
            value={min}
            max={Number.isInteger(max) ? max : 20}
            onChange={(value) => dispatch(setDailyClassLimits({ min_periods: value }))}
          />
          <ClassCountInput
            label="Most classes"
            value={max}
            min={Number.isInteger(min) ? min : 0}
            onChange={(value) => dispatch(setDailyClassLimits({ max_periods: value }))}
          />
        </div>
      </Section>

      <Section label="Your school day" hint="From the operating hours, period length and breaks.">
        <Stats
          items={[
            { label: "Periods a day", value: fewestPeriods === null ? "—" : fewestPeriods === mostPeriods ? fewestPeriods : `${fewestPeriods}–${mostPeriods}` },
            { label: "Fewest", value: Number.isInteger(min) ? min : "—", unit: "classes" },
            { label: "Most", value: Number.isInteger(max) ? max : "—", unit: "classes" },
          ]}
        />
      </Section>

      {fewestPeriods === null && (
        <Section>
          <Note>Set up the operating hours and period duration to compare the limits with the periods of a day.</Note>
        </Section>
      )}
      {fewestPeriods !== null && Number.isInteger(min) && min > fewestPeriods && (
        <Section>
          <Note icon="lucide:triangle-alert">
            Some days only have {fewestPeriods} periods, so they can't reach {min} classes. Lower the fewest, or give
            those days their own limits next.
          </Note>
        </Section>
      )}
      {mostPeriods !== null && Number.isInteger(max) && max < mostPeriods && (
        <Section>
          <Note icon="lucide:clock">
            Days with more than {max} periods end with free periods: the generator keeps the first {max} and leaves the
            rest free.
          </Note>
        </Section>
      )}
    </WizardStep>
  );
}

export default DefaultLimitsStep;
