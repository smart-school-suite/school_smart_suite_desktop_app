import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { EmptyState, Note, Section, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import WeekPreview from "../../../../../components/SemesterTimetable/ConstraintWizard/WeekPreview";
import ToastSuccess from "../../../../../components/Toast/ToastSuccess";
import { dayLayoutFor } from "../../../../../utils/semesterTimetable/periodEstimates";
import { fromMinutes, sortDays } from "../../../../../utils/semesterTimetable/timeUtils";
import Button from "../../../../../components/Buttons/Button";

/**
 * Each picked day as it will be generated, classes and breaks included, with
 * the free periods in place, so the user sees how they fit into the day.
 */
function ReviewStep({ handleClose, previousStep, goToStep }) {
  const hard = useSelector((state) => state.semesterTimetable.hard_constraints);
  const rF = useSelector((state) => state.semesterTimetable.soft_constraints.requested_free_periods);

  // Only the days picked for free periods: that is all this constraint touches.
  const weekDays = sortDays(rF.days);
  const layouts = Object.fromEntries(weekDays.map((day) => [day, dayLayoutFor(hard, day)]));
  const slotsFor = (day) => rF.slots.find((item) => item.day === day)?.slots ?? [];

  const isFree = (day, period) =>
    slotsFor(day).some(
      (slot) => slot.start_time?.value === fromMinutes(period.start) && slot.end_time?.value === fromMinutes(period.end),
    );

  const placed = weekDays.reduce(
    (sum, day) => sum + (layouts[day]?.periods.filter((period) => isFree(day, period)).length ?? 0),
    0,
  );
  const saved = rF.slots.reduce((sum, item) => sum + (item.slots?.length ?? 0), 0);
  const skipped = saved - placed;
  const freeDays = weekDays.filter((day) => layouts[day]?.periods.some((period) => isFree(day, period))).length;
  const hasGrid = weekDays.some((day) => layouts[day]);

  const save = () => {
    handleClose();
    toast.custom(<ToastSuccess title="Free periods saved" description="They will be applied the next time you generate." />);
  };

  return (
    <WizardStep
      footer={
        <WizardFooter onBack={previousStep} onNext={save} nextLabel="Save free periods" nextIcon="lucide:check" />
      }
    >
      <Section
        label={
          placed
            ? `${placed} free ${placed === 1 ? "period" : "periods"} on ${freeDays} ${freeDays === 1 ? "day" : "days"}`
            : "No free periods yet"
        }
        action={
          <Button variant="ghost" size="sm" icon="lucide:pencil" onClick={() => goToStep("CONFIGURE_FREE_PERIOD")}>
            Change periods
          </Button>
        }
      >
        {hasGrid ? (
          <WeekPreview days={weekDays} layouts={layouts} highlight={isFree} highlightLabel="Free" baseLabel="Class" />
        ) : (
          <EmptyState icon="lucide:clock-alert" title="No timetable grid yet" text="Set the operating hours and period length first." />
        )}
      </Section>

      {skipped > 0 && (
        <Section>
          <Note icon="lucide:triangle-alert">
            {skipped} saved {skipped === 1 ? "time doesn't" : "times don't"} match a period and will be skipped.
          </Note>
        </Section>
      )}
    </WizardStep>
  );
}

export default ReviewStep;
