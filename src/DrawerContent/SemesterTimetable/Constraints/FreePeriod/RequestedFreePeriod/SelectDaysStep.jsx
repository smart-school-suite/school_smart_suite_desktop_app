import { useDispatch, useSelector } from "react-redux";
import {
  DayPicker,
  Note,
  Section,
  WizardFooter,
  WizardStep,
} from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import {
  addRequestedFreePeriodDays,
  removeRequestedFreePeriodDays,
} from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import { resolveScheduleDays } from "../../../../../utils/semesterTimetable/timeUtils";
import T, { tr } from "../../../../../i18n/T";

function SelectDaysStep({ nextStep, previousStep }) {
  const dispatch = useDispatch();
  const opDays = useSelector(
    (state) =>
      state.semesterTimetable.hard_constraints.operational_period
        .operational_days,
  );
  const rFDays = useSelector(
    (state) =>
      state.semesterTimetable.soft_constraints.requested_free_periods.days,
  );
  const slots = useSelector(
    (state) =>
      state.semesterTimetable.soft_constraints.requested_free_periods.slots,
  );

  const toggleDay = (day, isSelected) =>
    dispatch(
      isSelected
        ? removeRequestedFreePeriodDays({ day })
        : addRequestedFreePeriodDays({ day }),
    );

  const daysWithSlots = slots.filter((item) => item.slots?.length).length;

  return (
    <WizardStep
      title={tr("Which days need free periods?")}
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={nextStep}
          nextDisabled={rFDays.length === 0}
          hint={tr("Select at least one day")}
        />
      }
    >
      <Section>
        <DayPicker
          selected={rFDays}
          available={resolveScheduleDays(opDays)}
          onToggle={toggleDay}
        />
      </Section>

      {daysWithSlots > 0 && (
        <Section>
          <Note><T>Removing a day also removes its free periods.</T></Note>
        </Section>
      )}
    </WizardStep>
  );
}

export default SelectDaysStep;
