import { useDispatch, useSelector } from "react-redux";
import {
  DayPicker,
  Note,
  Section,
  WizardFooter,
  WizardStep,
} from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { setOperationalPeriodField } from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import { dayLabel, sortDays } from "../../../../../utils/semesterTimetable/timeUtils";
import T, { tr } from "../../../../../i18n/T";

function OperatingDaysStep({ nextStep, previousStep }) {
  const dispatch = useDispatch();
  const opDays = useSelector(
    (state) =>
      state.semesterTimetable.hard_constraints.operational_period
        .operational_days,
  );

  // The reducer toggles: dispatching an existing day removes it.
  const toggleDay = (day) =>
    dispatch(setOperationalPeriodField({ field: "operational_days", value: day }));

  const summary = opDays.length
    ? sortDays(opDays).map(dayLabel).join(", ")
    : null;

  return (
    <WizardStep
      title={tr("Operating days")}
      description={tr("Choose the days of the week your institution holds classes. Days you leave out are never used by the timetable generator.")}
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={nextStep}
          nextDisabled={opDays.length === 0}
          hint={tr("Select at least one day")}
        />
      }
    >
      <Section
        label={tr("Days of the week")}
        hint={
          summary
            ? `${opDays.length} selected · ${summary}`
            : tr("Nothing selected yet")
        }
      >
        <DayPicker selected={opDays} onToggle={toggleDay} />
      </Section>

      <Section>
        <Note>
          <T>Every selected day uses the normal operating hours. You can give
          individual days different hours in the next steps.</T>
        </Note>
      </Section>
    </WizardStep>
  );
}

export default OperatingDaysStep;
