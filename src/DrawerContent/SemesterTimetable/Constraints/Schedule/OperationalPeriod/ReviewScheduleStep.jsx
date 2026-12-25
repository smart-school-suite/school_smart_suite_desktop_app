import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { ChoiceCard, DayList, DayRow, EmptyState, Section, Stats, TimeSpan, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import ToastSuccess from "../../../../../components/Toast/ToastSuccess";
import { setOperationalPeriodField } from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import {
  formatTime,
  minutesBetween,
  sortDays,
  toHours,
} from "../../../../../utils/semesterTimetable/timeUtils";

import Button from "../../../../../components/Buttons/Button";
import T, { tr } from "../../../../../i18n/T";
function ReviewScheduleStep({ handleClose, nextStep, previousStep, goToStep }) {
  const dispatch = useDispatch();
  const operationalPeriod = useSelector(
    (state) => state.semesterTimetable.hard_constraints.operational_period,
  );
  const opDays = sortDays(operationalPeriod.operational_days);
  const start = operationalPeriod.start_time.value;
  const end = operationalPeriod.end_time.value;
  const dailyMinutes = minutesBetween(start, end) ?? 0;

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
      title={tr("Review your weekly schedule")}
      description={tr("Check the days and hours below before continuing.")}
      footer={<WizardFooter onBack={previousStep} />}
    >
      <Section
        label={tr("Operating days")}
        action={
          <Button
            variant="link"
            icon="lucide:pencil"
            onClick={() => goToStep("DEFAULT_OPERATIONAL_PERIOD")}
          >
            <T>Edit hours</T>
          </Button>
        }
      >
        {opDays.length ? (
          <DayList>
            {opDays.map((day) => (
              <DayRow
                key={day}
                day={day}
                actions={
                  <Button
                    variant="ghost"
                    size="sm"
                    danger
                    icon="lucide:x"
                    onClick={() =>
                      dispatch(
                        setOperationalPeriodField({
                          field: "operational_days",
                          value: day,
                        }),
                      )
                    }
                    aria-label={tr("Remove day")}
                    title={tr("Remove day")}
                  />
                }
              >
                <TimeSpan start={start} end={end} />
              </DayRow>
            ))}
          </DayList>
        ) : (
          <EmptyState
            title={tr("No operating days")}
            text={tr("Go back and select the days your institution holds classes.")}
          />
        )}
      </Section>

      <Section label={tr("Weekly totals")}>
        <Stats
          items={[
            { label: tr("Operating days"), value: opDays.length },
            {
              label: tr("Hours per week"),
              value: toHours(dailyMinutes * opDays.length),
              unit: "h",
            },
          ]}
        />
      </Section>

      <Section label={tr("Do all operating days follow the same hours?")}>
        <div className="cw-choices">
          <ChoiceCard
            icon="lucide:calendar-check"
            title={tr("Yes, use the same hours every day")}
            text={tr("Every operating day runs {{formatTime}} – {{formatTime2}}. Finish setup.", { formatTime: formatTime(start), formatTime2: formatTime(end) })}
            onClick={finish}
          />
          <ChoiceCard
            icon="lucide:calendar-cog"
            title={tr("No, some days are different")}
            text={tr("Pick the days that open or close at other times.")}
            onClick={nextStep}
          />
        </div>
      </Section>
    </WizardStep>
  );
}

export default ReviewScheduleStep;
