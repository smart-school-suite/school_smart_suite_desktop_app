import { useDispatch } from "react-redux";
import { Note, Section, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { setDailyClassLimits } from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import LimitInput from "./LimitInput";
import { isValidLimit, useSchoolDays } from "./dailyClassLimits";
import { anyShort, CellLegend, WeekPreview } from "./PeriodCells";
import T, { tr } from "../../../../../i18n/T";

function DefaultLimitsStep({ nextStep, previousStep }) {
  const dispatch = useDispatch();
  const { limits, rows } = useSchoolDays();
  const { min_periods: min, max_periods: max } = limits;
  const bothSet = Number.isInteger(min) && Number.isInteger(max);
  const known = rows.some((row) => row.periods !== null);

  return (
    <WizardStep
      title={tr("Default limits")}
      description={tr("For a normal school day.")}
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={nextStep}
          nextDisabled={!isValidLimit(limits)}
          hint={bothSet ? tr("The fewest can't be more than the most") : tr("Set both limits")}
        />
      }
    >
      <Section>
        <div className="cw-limit-pair">
          <LimitInput
            label={tr("Fewest")}
            unit="classes a day"
            hint={null}
            value={min}
            max={Number.isInteger(max) ? max : 20}
            onChange={(value) => dispatch(setDailyClassLimits({ min_periods: value }))}
          />
          <LimitInput
            label={tr("Most")}
            unit="classes a day"
            hint={null}
            value={max}
            min={Number.isInteger(min) ? min : 0}
            onChange={(value) => dispatch(setDailyClassLimits({ max_periods: value }))}
          />
        </div>
      </Section>

      {known ? (
        <Section label={tr("Your week")} action={<CellLegend min={min} max={max} short={anyShort(rows)} />}>
          <WeekPreview rows={rows} />
        </Section>
      ) : (
        <Section>
          <Note><T>Set the operating hours and period length to preview your week.</T></Note>
        </Section>
      )}
    </WizardStep>
  );
}

export default DefaultLimitsStep;
