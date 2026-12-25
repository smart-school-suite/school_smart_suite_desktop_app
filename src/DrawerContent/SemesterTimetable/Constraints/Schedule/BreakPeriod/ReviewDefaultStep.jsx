import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import {
  ChoiceCard,
  DayList,
  DayRow,
  Section,
  TimeSpan,
  WizardFooter,
  WizardStep,
} from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import ToastSuccess from "../../../../../components/Toast/ToastSuccess";
import { resolveScheduleDays } from "../../../../../utils/semesterTimetable/timeUtils";
import { tr } from "../../../../../i18n/T";

function ReviewDefaultStep({ handleClose, nextStep, previousStep, goToStep }) {
  const breakPeriod = useSelector(
    (state) => state.semesterTimetable.hard_constraints.break_period,
  );
  const operationalPeriod = useSelector(
    (state) => state.semesterTimetable.hard_constraints.operational_period,
  );
  const days = resolveScheduleDays(operationalPeriod.operational_days);
  const usingFullWeek = operationalPeriod.operational_days.length === 0;

  const finish = () => {
    handleClose();
    toast.custom(
      <ToastSuccess
        title={tr("Configuration Successfully Completed")}
        description={tr("Configuration has been successfully completed.")}
      />,
    );
  };

  return (
    <WizardStep
      title={tr("How the break applies across the week")}
      description={
        usingFullWeek
          ? tr("No operating days are set yet, so the break is shown for the full week.")
          : tr("Every operating day currently uses the default break.")
      }
      footer={<WizardFooter onBack={previousStep} />}
    >
      <Section label={tr("Weekly coverage")}>
        <DayList>
          {days.map((day) => (
            <DayRow key={day} day={day}>
              <TimeSpan
                start={breakPeriod.start_time.value}
                end={breakPeriod.end_time.value}
              />
            </DayRow>
          ))}
        </DayList>
      </Section>

      <Section
        label={tr("Is the break the same every day?")}
        hint={tr("For example no break on a short day, or a later break on Fridays.")}
      >
        <div className="cw-choices">
          <ChoiceCard
            icon="lucide:calendar-check"
            title={tr("No, every day uses this break")}
            text={tr("Apply the default break to all operating days and finish.")}
            onClick={finish}
          />
          <ChoiceCard
            icon="lucide:calendar-cog"
            title={tr("Yes, some days are different")}
            text={tr("Remove the break from some days or give them another time.")}
            onClick={nextStep}
          />
          <ChoiceCard
            icon="lucide:coffee"
            title={tr("Add more breaks")}
            text={tr("The day has other breaks too, such as a morning break or lunch.")}
            onClick={() => goToStep("BREAK_PERIOD_ADDITIONAL_BREAKS")}
          />
        </div>
      </Section>
    </WizardStep>
  );
}

export default ReviewDefaultStep;
