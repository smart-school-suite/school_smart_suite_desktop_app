import { Badge, BADGE_VARIANT } from "@/components/Renderer/badges";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { DayList, DayRow, EmptyState, Section, Stats, TimeSpan, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import ToastSuccess from "../../../../../components/Toast/ToastSuccess";
import { setOperationalPeriodField } from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import {
  minutesBetween,
  sortDays,
  toHours,
} from "../../../../../utils/semesterTimetable/timeUtils";

import Button from "../../../../../components/Buttons/Button";
import T, { tr } from "../../../../../i18n/T";
function FinalReviewStep({ handleClose, previousStep, goToStep }) {
  const dispatch = useDispatch();
  const operationalPeriod = useSelector(
    (state) => state.semesterTimetable.hard_constraints.operational_period,
  );
  const opDays = sortDays(operationalPeriod.operational_days);

  const resolveTime = (day) => {
    const exception = operationalPeriod.day_exceptions.find(
      (item) => item.day === day,
    );
    if (exception) {
      return {
        startTime: exception.start_time.value,
        endTime: exception.end_time.value,
        isException: true,
      };
    }
    return {
      startTime: operationalPeriod.start_time.value,
      endTime: operationalPeriod.end_time.value,
      isException: false,
    };
  };

  const totalMinutes = opDays.reduce((total, day) => {
    const { startTime, endTime } = resolveTime(day);
    return total + (minutesBetween(startTime, endTime) ?? 0);
  }, 0);
  const exceptionCount = opDays.filter((day) => resolveTime(day).isException)
    .length;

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
      title={tr("Review your operating schedule")}
      description={tr("This is the schedule the timetable generator will use. Check it before saving.")}
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={finish}
          nextLabel={tr("Save schedule")}
          nextIcon="lucide:check"
          nextDisabled={opDays.length === 0}
          hint={tr("Add at least one operating day")}
        />
      }
    >
      <Section label={tr("Summary")}>
        <Stats
          items={[
            { label: tr("Operating days"), value: opDays.length },
            { label: tr("With custom hours"), value: exceptionCount },
            { label: tr("Hours per week"), value: toHours(totalMinutes), unit: "h" },
          ]}
        />
      </Section>

      <Section
        label={tr("Week at a glance")}
        action={
          <>
            <Button
              variant="ghost"
              size="sm"
              icon="lucide:clock"
              onClick={() => goToStep("DEFAULT_OPERATIONAL_PERIOD")}
            >
              <T>Normal hours</T>
            </Button>
            <Button
              variant="link"
              icon="lucide:pencil"
              onClick={() => goToStep("OPERATIONAL_PERIOD_CONFIGURE_EXCEPTION")}
            >
              <T>Exceptions</T>
            </Button>
          </>
        }
      >
        {opDays.length ? (
          <DayList>
            {opDays.map((day) => {
              const { startTime, endTime, isException } = resolveTime(day);
              return (
                <DayRow
                  key={day}
                  day={day}
                  badge={
                    isException ? (
                      <Badge variant={BADGE_VARIANT.WARNING}><T>Custom hours</T></Badge>
                    ) : (
                      <Badge variant={BADGE_VARIANT.NEUTRAL}><T>Normal</T></Badge>
                    )
                  }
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
                  <TimeSpan start={startTime} end={endTime} />
                </DayRow>
              );
            })}
          </DayList>
        ) : (
          <EmptyState
            title={tr("No operating days")}
            text={tr("Without operating days the generator has nowhere to place classes.")}
          />
        )}
      </Section>
    </WizardStep>
  );
}

export default FinalReviewStep;
