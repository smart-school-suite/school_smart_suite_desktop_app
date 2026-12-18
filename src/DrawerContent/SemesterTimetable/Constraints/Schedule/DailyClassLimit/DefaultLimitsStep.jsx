import { useDispatch } from "react-redux";
import { Note, Section, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { setDailyClassLimits } from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import ClassCountInput from "./ClassCountInput";
import { isValidLimit, useSchoolDays } from "./dailyClassLimits";
import { anyShort, CellLegend, WeekPreview } from "./PeriodCells";

function DefaultLimitsStep({ nextStep, previousStep }) {
  const dispatch = useDispatch();
  const { limits, rows } = useSchoolDays();
  const { min_periods: min, max_periods: max } = limits;
  const bothSet = Number.isInteger(min) && Number.isInteger(max);
  const known = rows.some((row) => row.periods !== null);

  return (
    <WizardStep
      title="Default limits"
      description="For a normal school day."
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={nextStep}
          nextDisabled={!isValidLimit(limits)}
          hint={bothSet ? "The fewest can't be more than the most" : "Set both limits"}
        />
      }
    >
      <Section>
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

      {known ? (
        <Section label="Your week" action={<CellLegend min={min} max={max} short={anyShort(rows)} />}>
          <WeekPreview rows={rows} />
        </Section>
      ) : (
        <Section>
          <Note>Set the operating hours and period length to preview your week.</Note>
        </Section>
      )}
    </WizardStep>
  );
}

export default DefaultLimitsStep;
