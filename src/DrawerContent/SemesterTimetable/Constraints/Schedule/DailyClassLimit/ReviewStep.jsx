import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import { Section, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import ToastSuccess from "../../../../../components/Toast/ToastSuccess";
import { setDailyClassLimitsEnabled } from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import { isValidLimit, useSchoolDays } from "./dailyClassLimits";
import { anyShort, CellLegend, WeekPreview } from "./PeriodCells";
import Button from "../../../../../components/Buttons/Button";
import T, { tr } from "../../../../../i18n/T";
function ReviewStep({ handleClose, previousStep, goToStep }) {
  const dispatch = useDispatch();
  const { limits, rows } = useSchoolDays();
  const valid = isValidLimit(limits) && (limits.day_exceptions ?? []).every(isValidLimit);

  const save = () => {
    dispatch(setDailyClassLimitsEnabled(true));
    handleClose();
    toast.custom(
      <ToastSuccess title={tr("Configuration Successful")} description={tr("Classes per day will be applied the next time you generate.")} />,
    );
  };

  const turnOff = () => {
    dispatch(setDailyClassLimitsEnabled(false));
    handleClose();
  };

  return (
    <WizardStep
      title={tr("Review classes per day")}
      description={tr("Every day with its limits.")}
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={save}
          nextLabel={tr("Save class limits")}
          nextIcon="lucide:check"
          nextDisabled={!valid}
          hint={tr("Every limit needs the fewest not above the most")}
        />
      }
    >
      <Section
        label={tr("Your week")}
        action={
          <Button variant="link" icon="lucide:pencil" onClick={() => goToStep("CUSTOM_CLASS_LIMIT_DAYS")}>
            <T>Edit days</T>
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
            <T>Stop limiting classes per day</T>
          </Button>
        </Section>
      )}
    </WizardStep>
  );
}

export default ReviewStep;
