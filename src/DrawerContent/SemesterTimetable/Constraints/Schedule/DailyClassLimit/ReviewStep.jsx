import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import { Section, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import ToastSuccess from "../../../../../components/Toast/ToastSuccess";
import { setDailyClassLimitsEnabled } from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import { isValidLimit, useSchoolDays } from "./dailyClassLimits";
import { anyShort, CellLegend, WeekPreview } from "./PeriodCells";
import Button from "../../../../../components/Buttons/Button";
function ReviewStep({ handleClose, previousStep, goToStep }) {
  const dispatch = useDispatch();
  const { limits, rows } = useSchoolDays();
  const valid = isValidLimit(limits) && (limits.day_exceptions ?? []).every(isValidLimit);

  const save = () => {
    dispatch(setDailyClassLimitsEnabled(true));
    handleClose();
    toast.custom(
      <ToastSuccess title="Configuration Successful" description="Classes per day will be applied the next time you generate." />,
    );
  };

  const turnOff = () => {
    dispatch(setDailyClassLimitsEnabled(false));
    handleClose();
  };

  return (
    <WizardStep
      title="Review classes per day"
      description="Every day with its limits."
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={save}
          nextLabel="Save class limits"
          nextIcon="lucide:check"
          nextDisabled={!valid}
          hint="Every limit needs the fewest not above the most"
        />
      }
    >
      <Section
        label="Your week"
        action={
          <Button variant="link" icon="lucide:pencil" onClick={() => goToStep("CUSTOM_CLASS_LIMIT_DAYS")}>
            Edit days
          </Button>
        }
      >
        <WeekPreview rows={rows} />
        <div className="pt-2">
          <CellLegend short={anyShort(rows)} />
        </div>
      </Section>

      {limits.enabled && (
        <Section>
          <Button variant="ghost" size="sm" icon="lucide:power" onClick={turnOff}>
            Stop limiting classes per day
          </Button>
        </Section>
      )}
    </WizardStep>
  );
}

export default ReviewStep;
